import pandas as pd
import numpy as np
import os
import sys
from pathlib import Path

try:
    from sklearn.model_selection import train_test_split
    from sklearn.preprocessing import StandardScaler
    from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
    from sklearn.ensemble import RandomForestClassifier
    import joblib
except ImportError as e:
    print(f"Error: Required packages not installed. Please install: {e}")
    print("Run: pip install scikit-learn pandas numpy joblib")
    sys.exit(1)

def load_diabetes_data(file_path='diabetes_prediction_dataset.csv'):
    """Load and validate diabetes dataset"""
    try:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Dataset file not found: {file_path}")
        
        df = pd.read_csv(file_path)
        print(f"Dataset loaded successfully. Shape: {df.shape}")
        print(f"Columns: {list(df.columns)}")
        print(f"Sample data:\n{df.head()}")
        
        # Check for missing values
        missing_values = df.isnull().sum()
        if missing_values.sum() > 0:
            print(f"Missing values found:\n{missing_values}")
            df = df.dropna()
            print(f"After removing missing values, shape: {df.shape}")
        
        return df
    except Exception as e:
        print(f"Error loading dataset: {e}")
        return None

def preprocess_data(df):
    """Preprocess the diabetes dataset"""
    try:
        # Separate features and target
        if 'diabetes' not in df.columns:
            raise ValueError("Target column 'diabetes' not found in dataset")
        
        X = df.drop('diabetes', axis=1)
        y = df['diabetes']
        
        print(f"Features shape: {X.shape}")
        print(f"Target distribution:\n{y.value_counts()}")
        
        # Encode categorical variables
        categorical_cols = ['gender', 'hypertension', 'heart_disease', 'smoking_history']
        categorical_cols = [col for col in categorical_cols if col in X.columns]
        
        if categorical_cols:
            X = pd.get_dummies(X, columns=categorical_cols, drop_first=True)
            print(f"After encoding categorical variables, features shape: {X.shape}")
        
        # Scale continuous features
        continuous_cols = ['age', 'bmi', 'HbA1c_level', 'blood_glucose_level']
        continuous_cols = [col for col in continuous_cols if col in X.columns]
        
        if continuous_cols:
            scaler = StandardScaler()
            X[continuous_cols] = scaler.fit_transform(X[continuous_cols])
            print(f"Continuous features scaled: {continuous_cols}")
        
        return X, y, scaler if 'scaler' in locals() else None
        
    except Exception as e:
        print(f"Error preprocessing data: {e}")
        return None, None, None

def train_model(X, y):
    """Train the diabetes prediction model"""
    try:
        # Split into train and test
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        print(f"Training set size: {X_train.shape[0]}")
        print(f"Test set size: {X_test.shape[0]}")
        
        # Train Random Forest model (more robust than XGBoost for this use case)
        model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
        model.fit(X_train, y_train)
        
        # Make predictions
        y_pred = model.predict(X_test)
        y_pred_proba = model.predict_proba(X_test)[:, 1]
        
        # Calculate metrics
        accuracy = accuracy_score(y_test, y_pred)
        
        print(f"\n=== DIABETES PREDICTION MODEL RESULTS ===")
        print(f"Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
        print(f"\nClassification Report:")
        print(classification_report(y_test, y_pred, digits=4))
        
        print(f"\nConfusion Matrix:")
        cm = confusion_matrix(y_test, y_pred)
        print(cm)
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': X.columns,
            'importance': model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print(f"\nTop 10 Most Important Features:")
        print(feature_importance.head(10))
        
        return model, scaler, accuracy, (X_test, y_test, y_pred, y_pred_proba)
        
    except Exception as e:
        print(f"Error training model: {e}")
        return None, None, None, None

def save_model(model, scaler, accuracy, filename='diabetes_model.pkl'):
    """Save the trained model and scaler"""
    try:
        model_data = {
            'model': model,
            'scaler': scaler,
            'accuracy': accuracy,
            'timestamp': pd.Timestamp.now()
        }
        joblib.dump(model_data, filename)
        print(f"\nModel saved successfully to {filename}")
        return True
    except Exception as e:
        print(f"Error saving model: {e}")
        return False

def analyze_dataset(df):
    """Analyze the diabetes dataset"""
    try:
        print("\n=== DATASET ANALYSIS ===")
        print(f"Total records: {len(df)}")
        print(f"Features: {len(df.columns) - 1}")  # Excluding target
        
        # Basic statistics
        print(f"\nBasic Statistics:")
        print(df.describe())
        
        # Target distribution
        print(f"\nDiabetes Distribution:")
        diabetes_counts = df['diabetes'].value_counts()
        print(diabetes_counts)
        print(f"Diabetes prevalence: {diabetes_counts[1]/len(df)*100:.2f}%")
        
        # Age distribution
        print(f"\nAge Distribution:")
        print(f"Mean age: {df['age'].mean():.1f} years")
        print(f"Age range: {df['age'].min()} - {df['age'].max()} years")
        
        # BMI distribution
        print(f"\nBMI Distribution:")
        print(f"Mean BMI: {df['bmi'].mean():.1f}")
        print(f"BMI range: {df['bmi'].min():.1f} - {df['bmi'].max():.1f}")
        
        # HbA1c and glucose levels
        print(f"\nHbA1c Levels:")
        print(f"Mean HbA1c: {df['HbA1c_level'].mean():.1f}%")
        print(f"High HbA1c (>6.5%): {(df['HbA1c_level'] > 6.5).sum()} patients")
        
        print(f"\nBlood Glucose Levels:")
        print(f"Mean glucose: {df['blood_glucose_level'].mean():.1f} mg/dL")
        print(f"High glucose (>140 mg/dL): {(df['blood_glucose_level'] > 140).sum()} patients")
        
        return True
        
    except Exception as e:
        print(f"Error analyzing dataset: {e}")
        return False

def main():
    """Main function to run diabetes analysis"""
    print("=== DIABETES PREDICTION ANALYSIS ===")
    
    # Load data
    df = load_diabetes_data()
    if df is None:
        return
    
    # Analyze dataset
    analyze_dataset(df)
    
    # Preprocess data
    X, y, scaler = preprocess_data(df)
    if X is None:
        return
    
    # Train model
    model, scaler, accuracy, test_results = train_model(X, y)
    if model is None:
        return
    
    # Save model
    save_model(model, scaler, accuracy)
    
    print("\n=== ANALYSIS COMPLETE ===")
    print("The diabetes prediction model has been trained and saved.")
    print("You can now use this model for predictions in your application.")

if __name__ == "__main__":
    main()