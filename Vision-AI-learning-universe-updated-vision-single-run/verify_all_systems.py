"""Comprehensive System-Wide Verification Suite for AI Learning Universe.
Uses standard library urllib for 100% dependency-free local execution.

Validates:
1. Core APIs (Health, Roadmaps, Concepts, Dictionary)
2. Complete Auth Lifecycle (Check username, Register, Login, Me, Bad Pass, Forgot Pass OTP, Verify OTP, Reset, Re-login, Logout)
3. Progress Persistence (Sync, Fetch from SQLite DB)
4. AI Mission Mode (Dataset fetch, Cleaning preview, 4 Model trainings)
5. All 21 Laboratory Endpoints
6. Negative & Boundary Testing
"""
import urllib.request
import urllib.error
import urllib.parse
import json
import uuid
import sys

BASE = "http://localhost:8000"
results = []

def test(name, passed, details=""):
    results.append({"name": name, "passed": passed, "details": details})
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name}" + (f" -> {details}" if details else ""))

def req(path, method="GET", data=None, headers=None):
    url = f"{BASE}{path}"
    h = headers.copy() if headers else {}
    body = None
    if data is not None:
        body = json.dumps(data).encode("utf-8")
        h["Content-Type"] = "application/json"
    
    request = urllib.request.Request(url, data=body, headers=h, method=method)
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            res_body = response.read().decode("utf-8")
            parsed = json.loads(res_body) if res_body else {}
            return response.status, parsed
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            parsed = json.loads(err_body)
        except Exception:
            parsed = {"raw": err_body}
        return e.code, parsed
    except Exception as ex:
        return 0, {"error": str(ex)}

def run_tests():
    print("=" * 60)
    print("1. CORE APIs & ROADMAPS")
    print("=" * 60)

    # Health Check (API prefix is /api/health)
    status, data = req("/api/health")
    test("Health Check", status == 200 and data.get("status") == "healthy", f"status={data.get('status')}")

    # Roadmaps for all 3 domains
    for d in ["data-science", "machine-learning", "deep-learning"]:
        status, data = req(f"/api/roadmaps/{d}")
        total = data.get("totalTopics", 0)
        test(f"Roadmap: {d}", status == 200 and total > 0, f"{total} topics across tiers")

    # Concepts list & single
    status, concepts = req("/api/concepts")
    test("Concepts List", status == 200 and len(concepts) > 30, f"{len(concepts)} concepts loaded")

    first_id = concepts[0]["id"]
    status, single = req(f"/api/concepts/{first_id}")
    test(f"Concept Detail ({first_id})", status == 200 and single.get("id") == first_id)

    # Dictionary API
    status, dict_data = req("/api/dictionary")
    test("Dictionary All", status == 200 and dict_data.get("total", 0) > 30, f"{dict_data.get('total')} terms")

    status, dict_search = req("/api/dictionary?search=gradient")
    test("Dictionary Search (gradient)", status == 200 and len(dict_search.get("terms", [])) > 0)

    status, dict_domain = req("/api/dictionary?domain=deep-learning")
    test("Dictionary Domain Filter (DL)", status == 200 and len(dict_domain.get("terms", [])) > 0)

    status, dict_term = req(f"/api/dictionary/{first_id}")
    test(f"Dictionary Term Detail ({first_id})", status == 200 and dict_term.get("term", {}).get("id") == first_id)

    print("\n" + "=" * 60)
    print("2. COMPLETE AUTH LIFECYCLE & SECURITY")
    print("=" * 60)

    uid = uuid.uuid4().hex[:8]
    test_user = f"auditor_{uid}"
    test_email = f"auditor_{uid}@ailab.local"
    test_pass = "TestPass@123"
    new_pass = "UpdatedPass@456"

    # Check username available
    status, data = req(f"/api/auth/check-username?username={test_user}")
    test("Check Username Available", status == 200 and data.get("available") is True)

    # Register
    status, auth_data = req("/api/auth/register", method="POST", data={
        "username": test_user,
        "email": test_email,
        "password": test_pass,
        "full_name": "System Auditor"
    })
    token = auth_data.get("token")
    user_id = auth_data.get("user", {}).get("userId")
    test("User Registration", status == 200 and token is not None, f"token={token[:12]}...")

    headers = {"Authorization": f"Bearer {token}"}

    # Verify Username now taken
    status, data = req(f"/api/auth/check-username?username={test_user}")
    test("Check Username Taken", status == 200 and data.get("available") is False)

    # Auth Me
    status, me_data = req("/api/auth/me", headers=headers)
    test("Auth /me with Token", status == 200 and me_data.get("username") == test_user)

    # Invalid Token Negative Test
    status, _ = req("/api/auth/me", headers={"Authorization": "Bearer invalid_garbage_token"})
    test("Auth /me Invalid Token Rejection", status == 401)

    # Login with wrong password
    status, _ = req("/api/auth/login", method="POST", data={"identifier": test_user, "password": "WrongPassword"})
    test("Login Wrong Password Rejection", status == 401)

    # Forgot password OTP request
    status, forgot_data = req("/api/auth/forgot-password", method="POST", data={"email": test_email})
    otp = forgot_data.get("dev_otp")
    test("Forgot Password OTP Generation", status == 200 and otp is not None, f"dev_otp={otp}")

    # Verify OTP to get reset token
    reset_token = None
    if otp:
        status, otp_data = req("/api/auth/verify-otp", method="POST", data={
            "email": test_email,
            "otp": otp
        })
        reset_token = otp_data.get("reset_token")
        test("Verify OTP & Issue Reset Token", status == 200 and reset_token is not None)

    # Reset password with resetToken
    if reset_token:
        status, reset_data = req("/api/auth/reset-password", method="POST", data={
            "resetToken": reset_token,
            "newPassword": new_pass,
            "confirmPassword": new_pass
        })
        test("Reset Password Execution", status == 200 and reset_data.get("status") == "success")

        # Login with new password
        status, new_auth = req("/api/auth/login", method="POST", data={"identifier": test_user, "password": new_pass})
        new_token = new_auth.get("token")
        test("Login with New Password", status == 200 and new_token is not None)
        if new_token:
            headers = {"Authorization": f"Bearer {new_token}"}

    # Logout
    status, _ = req("/api/auth/logout", method="POST", headers=headers)
    test("Auth Logout", status == 200)

    # Me after logout should be 401
    status, _ = req("/api/auth/me", headers=headers)
    test("Auth /me Rejected After Logout", status == 401)

    print("\n" + "=" * 60)
    print("3. PROGRESS PERSISTENCE (SQLite + Sync)")
    print("=" * 60)

    # Re-login to get active session
    status, re_auth = req("/api/auth/login", method="POST", data={"identifier": test_user, "password": new_pass})
    active_token = re_auth.get("token")
    auth_headers = {"Authorization": f"Bearer {active_token}"}

    # Sync progress
    progress_payload = {
        "userId": test_user,
        "records": {
            "linear-regression": {"status": "completed", "domain": "machine-learning", "xp": 100},
            "kmeans": {"status": "in-progress", "domain": "machine-learning", "xp": 50}
        },
        "mathRecords": {
            "math-linear-algebra": {"status": "completed", "domain": "machine-learning"}
        }
    }
    status, p_sync = req("/api/progress/sync", method="POST", data=progress_payload, headers=auth_headers)
    synced_count = p_sync.get("syncedTopics", 0) + p_sync.get("syncedMath", 0)
    test("Progress Sync", status == 200 and synced_count == 3, f"synced {synced_count} items")

    # Retrieve Progress
    status, p_data = req(f"/api/progress/{test_user}", headers=auth_headers)
    test("Progress Retrieval", status == 200 and "linear-regression" in p_data.get("records", {}))

    print("\n" + "=" * 60)
    print("4. AI MISSION MODE (Customer Churn End-to-End)")
    print("=" * 60)

    # 1. Dataset Fetch
    status, c_data = req("/api/missions/churn/dataset")
    n_samples = c_data.get("n_samples", 0)
    test("Mission Churn Dataset", status == 200 and n_samples > 0, f"{n_samples} samples loaded")

    # 2. Cleaning Preview
    status, clean_res = req("/api/missions/churn/clean-preview", method="POST", data={
        "missing_strategy": "median_impute",
        "categorical_encoding": "onehot",
        "scale_numeric": True
    })
    test("Mission Cleaning Preview", status == 200 and clean_res.get("rows_after_cleaning") is not None,
         f"rows={clean_res.get('rows_after_cleaning')}")

    # 3. Model Training (All 4 supported algorithms: logistic, tree, forest, knn)
    for algo in ["logistic", "tree", "forest", "knn"]:
        status, train_res = req("/api/missions/churn/train", method="POST", data={
            "algorithm": algo,
            "max_depth": 4,
            "n_neighbors": 5,
            "n_estimators": 50,
            "test_size": 0.25,
            "selected_features": ["tenure", "monthly_charges", "total_charges", "contract_type", "payment_method"],
            "missing_strategy": "median_impute",
            "categorical_encoding": "onehot",
            "scale_numeric": True,
            "class_weight_balanced": False
        })
        acc = train_res.get("accuracy")
        f1 = train_res.get("f1")
        cm = train_res.get("confusion_matrix")
        test(f"Mission Train: {algo.upper()}", status == 200 and acc is not None and cm is not None,
             f"Acc: {acc:.3f}, F1: {f1:.3f}" if acc else "Error")

    print("\n" + "=" * 60)
    print("5. LABORATORY & VISUALIZATION ENGINES (All 21 Algorithms)")
    print("=" * 60)

    # 1. Linear Regression
    status, data = req("/api/labs/linear-regression", method="POST", data={
        "data": [[1, 2], [2, 3], [3, 5], [4, 7], [5, 11]],
        "params": {"degree": 1}
    })
    test("Lab: Linear Regression", status == 200 and "slope" in data)

    # 2. KMeans
    status, data = req("/api/labs/kmeans", method="POST", data={
        "data": [[1, 2], [1.5, 1.8], [5, 8], [8, 8], [1, 0.6], [9, 11]],
        "k": 2,
        "maxIter": 10
    })
    test("Lab: KMeans Clustering", status == 200 and "centroids" in data)

    # 3. KNN
    status, data = req("/api/labs/knn", method="POST", data={
        "data": [[1.0, 2.0], [2.0, 3.0], [6.0, 7.0], [7.0, 8.0]],
        "labels": [0, 0, 1, 1],
        "query": [2.0, 2.0],
        "k": 3
    })
    test("Lab: KNN Classification", status == 200 and "predicted_class" in data)

    # 4. Decision Tree
    status, data = req("/api/labs/decision-tree", method="POST", data={
        "data": [[1.0, 2.0], [2.0, 3.0], [3.0, 4.0], [4.0, 5.0]],
        "labels": [0, 0, 1, 1],
        "maxDepth": 3,
        "criterion": "gini"
    })
    test("Lab: Decision Tree", status == 200 and "accuracy" in data)

    # 5. PCA
    status, data = req("/api/labs/pca", method="POST", data={
        "data": [[2.5, 2.4], [0.5, 0.7], [2.2, 2.9], [1.9, 2.2], [3.1, 3.0]],
        "nComponents": 2
    })
    test("Lab: PCA Projection", status == 200 and "components" in data)

    # Classification test dataset: [[x1, x2, label], ...]
    cls_data = [
        [1.0, 1.5, 0], [1.2, 1.8, 0], [0.8, 1.2, 0], [1.5, 2.0, 0],
        [5.0, 5.5, 1], [5.2, 5.8, 1], [4.8, 5.2, 1], [5.5, 6.0, 1]
    ]

    # 6. Logistic Regression
    status, data = req("/api/labs/logistic-regression", method="POST", data={
        "data": cls_data,
        "cParam": 1.0,
        "maxIter": 100
    })
    test("Lab: Logistic Regression", status == 200 and "accuracy" in data)

    # 7. Random Forest
    status, data = req("/api/labs/random-forest", method="POST", data={
        "data": cls_data,
        "nEstimators": 10,
        "maxDepth": 3
    })
    test("Lab: Random Forest", status == 200 and "feature_importances" in data)

    # 8. SVM
    status, data = req("/api/labs/svm", method="POST", data={
        "data": cls_data,
        "cParam": 1.0,
        "kernel": "rbf"
    })
    test("Lab: SVM Classification", status == 200 and "support_vectors" in data)

    # 9. Naive Bayes
    status, data = req("/api/labs/naive-bayes", method="POST", data={
        "data": cls_data,
        "varSmoothing": 1e-9
    })
    test("Lab: Naive Bayes", status == 200 and "class_priors" in data)

    # 10. Gradient Descent
    status, data = req("/api/labs/gradient-descent", method="POST", data={
        "functionType": "quadratic",
        "learningRate": 0.1,
        "epochs": 25,
        "startPoint": [4.0, 3.0]
    })
    test("Lab: Gradient Descent Optimizer", status == 200 and "trajectory" in data)

    # 11. Perceptron
    status, data = req("/api/labs/perceptron", method="POST", data={
        "data": [[0.0, 0.0, 0], [0.0, 1.0, 0], [1.0, 0.0, 0], [1.0, 1.0, 1]],
        "learningRate": 0.1,
        "maxEpochs": 25
    })
    test("Lab: Perceptron Gate", status == 200 and "final_accuracy" in data)

    # 12. CNN Feature Map
    status, data = req("/api/labs/cnn", method="POST", data={
        "imageMatrix": [
            [0.1, 0.2, 0.3, 0.4],
            [0.2, 0.4, 0.6, 0.8],
            [0.3, 0.6, 0.9, 0.7],
            [0.4, 0.8, 0.7, 0.5]
        ],
        "kernelType": "sobel_x",
        "stride": 1,
        "padding": 0
    })
    test("Lab: CNN Feature Map", status == 200 and "feature_map" in data)

    # 13. Autoencoder
    status, data = req("/api/labs/autoencoder", method="POST", data={
        "data": [[0.1, 0.2], [0.3, 0.4], [0.5, 0.6], [0.7, 0.8]],
        "latentDim": 1
    })
    test("Lab: Autoencoder Latent Space", status == 200 and "latent_dim" in data)

    # 14. Descriptive Statistics
    status, data = req("/api/labs/statistics", method="POST", data={
        "values": [12.5, 14.2, 15.8, 16.1, 17.0, 19.4, 22.1, 24.5, 28.0]
    })
    test("Lab: Descriptive Statistics", status == 200 and "mean" in data)

    # 15. Probability Distribution
    status, data = req("/api/labs/distribution", method="POST", data={
        "distType": "normal",
        "params": {"mean": 0.0, "std": 1.0}
    })
    test("Lab: Probability Distribution", status == 200 and "pdf" in data)

    # 16. Polynomial Regression
    status, data = req("/api/labs/polynomial-regression", method="POST", data={
        "points": [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]],
        "degree": 2,
        "regType": "none",
        "alpha": 0.0
    })
    test("Lab: Polynomial Regression", status == 200 and "coefficients" in data)

    # 17. Loss Surface
    status, data = req("/api/labs/loss-surface", method="POST", data={
        "points": [[1, 2], [2, 3], [3, 5], [4, 7]],
        "wRange": [-2.0, 4.0],
        "bRange": [-3.0, 3.0],
        "nGrid": 20
    })
    test("Lab: 3D Loss Surface", status == 200 and "z_surface" in data)

    # 18. RL Gridworld
    status, data = req("/api/labs/rl-gridworld", method="POST", data={
        "gridSize": 5,
        "episodes": 25,
        "alpha": 0.1,
        "gamma": 0.95
    })
    test("Lab: Reinforcement Learning Gridworld", status == 200 and "policy_grid" in data)

    # 19. Transformer Attention
    status, data = req("/api/labs/transformer-attention", method="POST", data={
        "tokens": ["The", "neural", "network", "learns"],
        "dModel": 16,
        "nHeads": 2
    })
    test("Lab: Transformer Attention Matrix", status == 200 and "heads" in data)

    # 20. MLP Stepper
    status, data = req("/api/labs/mlp-stepper", method="POST", data={
        "xInput": [0.5, -0.2],
        "target": 1.0,
        "layerSizes": [2, 4, 3, 1],
        "activation": "relu",
        "learningRate": 0.05
    })
    test("Lab: MLP Backpropagation Stepper", status == 200 and "prediction" in data)

    # 21. DBSCAN
    status, data = req("/api/labs/dbscan", method="POST", data={
        "points": [[1, 2], [1.5, 1.8], [2, 2], [8, 8], [8.5, 8.2], [9, 8]],
        "eps": 1.5,
        "minSamples": 2
    })
    test("Lab: DBSCAN Density Clustering", status == 200 and "points" in data)

    # Summary
    print("\n" + "=" * 60)
    print("VERIFICATION SUMMARY")
    print("=" * 60)
    passed_count = sum(1 for r in results if r["passed"])
    failed_count = sum(1 for r in results if not r["passed"])
    total_count = len(results)

    print(f"Total Tests Executed: {total_count}")
    print(f"Tests Passed:         {passed_count} ({passed_count/total_count*100:.1f}%)")
    print(f"Tests Failed:         {failed_count}")

    if failed_count > 0:
        print("\nFailed Tests:")
        for r in results:
            if not r["passed"]:
                print(f"  - {r['name']}: {r['details']}")
        sys.exit(1)
    else:
        print("\nALL SYSTEM VERIFICATIONS PASSED PERFECTLY (100%)!")
        sys.exit(0)

if __name__ == "__main__":
    run_tests()
