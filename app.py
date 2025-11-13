from flask import Flask, render_template_string, request, redirect, url_for

# Initialize Flask app (only once!)
app = Flask(__name__)

# HTML template for error display page (preferably in templates/error.html)
# For this example, keeping it as string for demonstration
ERROR_PAGE_HTML = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Error Page</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #f8d7da;
            color: #721c24;
            padding: 40px;
        }
        .container {
            background: #fff;
            border: 1px solid #f5c6cb;
            padding: 20px;
            border-radius: 10px;
            max-width: 800px;
            margin: auto;
        }
        h1 {
            color: #721c24;
        }
        .solution {
            margin-top: 20px;
            padding: 10px;
            background: #f1f1f1;
            border-left: 5px solid #c82333;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>An error occurred!</h1>
        <p><strong>Error:</strong> {{ error }}</p>
        <div class="solution">
            <strong>Possible Solution:</strong>
            <p>{{ solution }}</p>
        </div>
    </div>
</body>
</html>
"""

# Example route simulating an error (e.g., a backend issue)
@app.route('/simulate-backend-error')
def simulate_backend_error():
    try:
        # Simulate a Python error, e.g., a division by zero or a missing file
        result = 1 / 0
    except Exception as e:
        error_message = f"Backend Error: {str(e)}"
        solution = "Review the server logs for specific traceback. Check database connections or external API calls."
        return redirect(url_for('error_page', message=error_message, fix=solution))

# Error display route
@app.route('/error')
def error_page():
    message = request.args.get('message', 'Unknown error occurred')
    fix = request.args.get('fix', 'Try checking your code for common issues.')
    # If error.html exists in templates folder, use render_template('error.html', ...)
    return render_template_string(ERROR_PAGE_HTML, error=message, solution=fix)

# Route for frontend JavaScript to report errors to the backend
@app.route('/report-frontend-error', methods=['POST'])
def report_frontend_error():
    if request.is_json: # Check if the request body is JSON
        data = request.get_json()
        error_message = data.get('message', 'Undefined frontend error')
        source = data.get('source', 'unknown source')
        lineno = data.get('lineno', 'N/A')
        column = data.get('colno', 'N/A') # Common for JS error objects
        full_error = f"Frontend Error: {error_message} at {source} (line {lineno}, col {column})"
        solution = "Check client-side console for errors. Review recent changes in JavaScript, HTML, or CSS."
        # In a real app, you would log this error to a file/service here
        print(f"Logged Frontend Error: {full_error}") # For demonstration
        return redirect(url_for('error_page', message=full_error, fix=solution))
    else:
        # Handle cases where the frontend didn't send JSON as expected
        error_message = "Frontend error report received, but data was not JSON."
        solution = "Ensure JavaScript is sending error reports with 'Content-Type: application/json'."
        return redirect(url_for('error_page', message=error_message, fix=solution))


# Standard way to run the Flask application
if __name__ == '__main__':
    # This block only runs when the script is executed directly (e.g., 'python app.py')
    # Not when imported as a module for testing.
    app.run(debug=True) # debug=True enables auto-reloading and debug mode for development