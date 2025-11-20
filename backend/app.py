from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.ensemble import BaggingClassifier
from sklearn.tree import DecisionTreeClassifier
import pandas as pd
import os

app = Flask(__name__)
# Allow CORS from any localhost port (for Next.js development)
CORS(app, resources={
    r"/bagging": {"origins": ["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://127.0.0.1:3001"]}, 
    r"/datasets/*": {"origins": ["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://127.0.0.1:3001"]}
})

# ✅ Serve datasets from datasets folder
@app.route('/datasets/<name>', methods=['GET'])
def get_dataset(name):
    try:
        # Map dataset names to file names
        dataset_files = {
            'diabetes': 'diabetes_sample_dataset.csv',
            'cancer': 'breast_cancer_sample_dataset.csv',
            'heart': 'heart_disease_sample_dataset.csv'
        }
        
        if name not in dataset_files:
            return jsonify({'error': 'Dataset not found'}), 404
        
        # Read dataset from datasets folder
        file_path = os.path.join('datasets', dataset_files[name])
        data = pd.read_csv(file_path)
        
        return jsonify(data.to_dict(orient='records'))

    except Exception as e:
        print("Dataset error:", str(e))
        return jsonify({'error': str(e)}), 500

# ✅ Train Bagging model
@app.route('/bagging', methods=['POST'])
def run_bagging():
    try:
        data = request.get_json()
        print("Received data:", data)

        # Validate required fields
        if not all(k in data for k in ['dataset', 'features', 'target', 'params']):
            return jsonify({'error': 'Missing required fields'}), 400

        # Extract parameters first
        features = data['features']
        target = data['target']
        
        # Convert dataset and clean missing values
        dataset = pd.DataFrame(data['dataset'])
        dataset = dataset.replace('', pd.NA)
        
        # Only drop rows where critical columns (features + target) have missing values
        # This preserves as much data as possible while ensuring model training works
        critical_columns = features + [target]
        dataset = dataset.dropna(subset=critical_columns)
        
        if len(dataset) == 0:
            return jsonify({'error': 'No valid data rows after removing missing values in features or target'}), 400
        
        print(f"Dataset shape after cleaning: {dataset.shape}, columns: {list(dataset.columns)}")
        params = data['params']
        base_params = params.get('base_estimator_params', {})

        # Validate that all requested features exist in dataset
        missing_features = [f for f in features if f not in dataset.columns]
        if missing_features:
            return jsonify({'error': f'Features not found in dataset: {missing_features}'}), 400
        
        if target not in dataset.columns:
            return jsonify({'error': f'Target column "{target}" not found in dataset'}), 400

        # Prepare training data
        # Ensure features are numeric - convert to float, coercing errors to NaN
        X = dataset[features].copy()
        for feature in features:
            X[feature] = pd.to_numeric(X[feature], errors='coerce')
        
        # Check for any remaining NaN values in features
        if X.isna().any().any():
            print(f"Warning: Found NaN values in features after conversion. Columns with NaN: {X.columns[X.isna().any()].tolist()}")
            # Drop rows with NaN in features (shouldn't happen if we cleaned above, but safety check)
            valid_indices = ~X.isna().any(axis=1)
            X = X[valid_indices]
            dataset = dataset[valid_indices]
            print(f"Dataset shape after removing NaN in features: {dataset.shape}")
        
        X = X.astype(float)
        y = dataset[target]
        
        if len(X) == 0 or len(y) == 0:
            return jsonify({'error': 'No valid training data after processing'}), 400
        
        print(f"Training on {len(X)} samples with {len(features)} features")

        # Create base estimator
        base_estimator = DecisionTreeClassifier(
            max_depth=base_params.get('max_depth'),
            min_samples_leaf=base_params.get('min_samples_leaf', 1)
        )

        # Train Bagging model
        model = BaggingClassifier(
            estimator=base_estimator,
            n_estimators=params.get('n_estimators', 10),
            max_samples=params.get('max_samples', 1.0),
            max_features=params.get('max_features', 1.0),
            random_state=42
        )
        model.fit(X, y)
        predictions = model.predict(X)

        # Add predictions to dataset
        dataset['prediction'] = predictions.tolist()

        # IMPORTANT: Ensure the original feature columns are preserved as numeric types
        # The X dataframe only extracts features for training, but we need to return all original columns
        # Make sure feature columns in the returned dataset are numeric (not string)
        for feature in features:
            if feature in dataset.columns:
                dataset[feature] = pd.to_numeric(dataset[feature], errors='coerce')
        
        # Convert to dict and ensure all numeric types are JSON serializable
        result = dataset.to_dict(orient='records')
        
        # Convert numpy types to native Python types for JSON serialization
        import numpy as np
        for record in result:
            for key, value in record.items():
                if pd.isna(value):
                    # Handle NaN/NA values - convert to None for JSON
                    record[key] = None
                elif isinstance(value, (np.integer, np.int64, np.int32)):
                    record[key] = int(value)
                elif isinstance(value, (np.floating, np.float64, np.float32)):
                    record[key] = float(value)
                elif isinstance(value, np.ndarray):
                    record[key] = value.tolist()
        
        # Debug: Print first record structure
        if result and len(result) > 0:
            first_record = result[0]
            print(f"Returning {len(result)} records with columns: {list(first_record.keys())}")
            print(f"Sample record (first 5 keys): {dict(list(first_record.items())[:5])}")
            print(f"Feature values in first record:")
            for feat in features:
                print(f"  {feat}: {first_record.get(feat)} (type: {type(first_record.get(feat)).__name__})")
        
        return jsonify(result)

    except Exception as e:
        error_msg = str(e)
        print("Error:", error_msg)
        import traceback
        traceback.print_exc()
        return jsonify({'error': error_msg, 'type': type(e).__name__}), 500

if __name__ == '__main__':
    print("Starting Flask app...")
    print("Server will be available at http://localhost:5000")
    print("Make sure the 'datasets' folder contains the required CSV files:")
    print("  - diabetes_sample_dataset.csv")
    print("  - breast_cancer_sample_dataset.csv")
    print("  - heart_disease_sample_dataset.csv")
    app.run(debug=True, host='0.0.0.0', port=5000)