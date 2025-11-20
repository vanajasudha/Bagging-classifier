import requests

url = 'http://localhost:5000/bagging'

payload = {
    "dataset": [
        {"feature1": 5.1, "feature2": 3.5, "target": 0},
        {"feature1": 4.9, "feature2": 3.0, "target": 0},
        {"feature1": 6.2, "feature2": 2.8, "target": 1}
    ],
    "features": ["feature1", "feature2"],
    "target": "target",
    "params": {
        "n_estimators": 10,
        "max_samples": 0.8
    }
}

response = requests.post(url, json=payload)

print("Status Code:", response.status_code)
print("Response JSON:", response.json())