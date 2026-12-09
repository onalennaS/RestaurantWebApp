from flask import Flask, render_template, request, redirect, url_for, flash

app = Flask(__name__)
app.secret_key = 'your_secret_key'

@app.route('/')
def home():
    return render_template('home.html')

@app.route('/menu')
def menu():
    return render_template('menu.html')

@app.route('/booking', methods=['GET', 'POST'])
def booking():
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        guests = request.form.get('guests', '').strip()
        date = request.form.get('date', '').strip()
        time = request.form.get('time', '').strip()
        flash(f'Thank you {name}. Your table for {guests} on {date} at {time} is requested. We will confirm by email.')
        return redirect(url_for('booking'))
    return render_template('booking.html')

@app.route('/contact', methods=['GET', 'POST'])
def contact():
    if request.method == 'POST':
        name = request.form.get('firstName', 'there').strip() or 'there'
        flash(f'Thank you {name}. Your note is with the team, and we will reply shortly.')
        return redirect(url_for('contact'))
    return render_template('contact.html')

if __name__ == '__main__':
    app.run(debug=True)
