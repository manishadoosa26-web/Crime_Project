from flask import Flask, render_template, jsonify, request
import random
import time

app = Flask(__name__, template_folder='.', static_folder='.', static_url_path='')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    location = data.get('location', 'Unknown')
    
    # Simulate ML Prediction
    time.sleep(1)
    confidence = random.uniform(85, 98)
    risk_level = random.choice(['High', 'Medium', 'Low'])
    
    # Generate some coordinates for the map based on location
    # In a real app, this would use a geocoder
    prediction_coords = [17.3850 + random.uniform(-0.05, 0.05), 78.4867 + random.uniform(-0.05, 0.05)]
    
    return jsonify({
        'status': 'success',
        'prediction': {
            'location': location,
            'confidence': f"{confidence:.2f}%",
            'risk_level': risk_level,
            'recommended_action': 'Increase patrolling in northern sectors' if risk_level == 'High' else 'Standard monitoring',
            'coords': prediction_coords
        }
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)