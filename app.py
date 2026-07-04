import os
import io
import csv
from flask import Flask, request, jsonify, session, send_from_directory, make_response
from database import init_db, add_contact_message, get_all_contact_messages, delete_contact_message

app = Flask(__name__, static_folder='.', static_url_path='')
app.secret_key = os.environ.get('PORTFOLIO_SECRET_KEY', 'sakthivel-portfolio-secret-2026')

# Configurable admin credentials
ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME', 'admin')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')

# Ensure database is initialized
init_db()

def is_authenticated():
    """Check if the user session is authenticated."""
    return session.get('logged_in') is True

@app.route('/')
def index():
    """Serve the portfolio index page."""
    return send_from_directory('.', 'index.html')

@app.route('/resume')
def resume():
    """Serve the interactive printable resume page."""
    return send_from_directory('.', 'resume.html')


@app.route('/api/contact', methods=['POST'])
def contact_submit():
    """API endpoint to receive and store contact form submissions."""
    data = request.get_json() or {}
    
    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    message = data.get('message', '').strip()
    
    # Validation
    if not name:
        return jsonify({'error': 'Name is required.'}), 400
    if not email or '@' not in email or '.' not in email:
        return jsonify({'error': 'A valid email address is required.'}), 400
    if not message:
        return jsonify({'error': 'Message cannot be empty.'}), 400
        
    success = add_contact_message(name, email, message)
    if success:
        return jsonify({'message': 'Your message has been received successfully!'}), 200
    else:
        return jsonify({'error': 'An internal error occurred. Please try again later.'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """API endpoint for admin authentication."""
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    
    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        session['logged_in'] = True
        return jsonify({'message': 'Logged in successfully.'}), 200
    else:
        return jsonify({'error': 'Invalid username or password.'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    """API endpoint to clear admin session."""
    session.pop('logged_in', None)
    return jsonify({'message': 'Logged out successfully.'}), 200

@app.route('/api/messages', methods=['GET'])
def get_messages():
    """API endpoint to retrieve all contact messages. Requires authentication."""
    if not is_authenticated():
        return jsonify({'error': 'Unauthorized access.'}), 401
    
    messages = get_all_contact_messages()
    return jsonify({'messages': messages}), 200

@app.route('/api/messages/<int:message_id>', methods=['DELETE'])
def delete_message(message_id):
    """API endpoint to delete a specific contact message. Requires authentication."""
    if not is_authenticated():
        return jsonify({'error': 'Unauthorized access.'}), 401
        
    success = delete_contact_message(message_id)
    if success:
        return jsonify({'message': f'Message {message_id} deleted successfully.'}), 200
    else:
        return jsonify({'error': f'Failed to delete message {message_id} or message not found.'}), 404

@app.route('/api/messages/export', methods=['GET'])
def export_messages():
    """API endpoint to export all messages as a CSV file. Requires authentication."""
    if not is_authenticated():
        return jsonify({'error': 'Unauthorized access.'}), 401
        
    messages = get_all_contact_messages()
    
    # Generate CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # CSV Header
    writer.writerow(['ID', 'Name', 'Email', 'Message', 'Submitted At'])
    
    # CSV Data Rows
    for msg in messages:
        writer.writerow([
            msg['id'],
            msg['name'],
            msg['email'],
            msg['message'],
            msg['created_at']
        ])
    
    csv_data = output.getvalue()
    output.close()
    
    # Create the HTTP response
    response = make_response(csv_data)
    response.headers['Content-Disposition'] = 'attachment; filename=contact_messages.csv'
    response.headers['Content-Type'] = 'text/csv'
    return response

# Error handlers to fallback to index.html or handle 404 gracefully
@app.errorhandler(404)
def page_not_found(e):
    # If the user tries to load a file that doesn't exist, we send a 404 API response or redirect to index.html
    if request.path.startswith('/api/'):
        return jsonify({'error': 'API endpoint not found.'}), 404
    return send_from_directory('.', 'index.html')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
