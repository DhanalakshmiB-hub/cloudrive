from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2

app = Flask(__name__)
CORS(app)

conn = psycopg2.connect(
    dbname="cloudrive",
    user="postgres",
    password="1234",
    host="localhost"
)
cur = conn.cursor()

cur.execute("""CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL)""")

cur.execute("""CREATE TABLE IF NOT EXISTS files (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL,
    filename TEXT NOT NULL,
    filesize TEXT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""")

conn.commit()

@app.route("/register", methods=["POST"])
def register():
    data = request.json
    try:
        cur.execute("INSERT INTO users (username, password) VALUES (%s, %s)",
                    (data["username"], data["password"]))
        conn.commit()
        return jsonify({"ok": True})
    except:
        return jsonify({"ok": False, "msg": "Username already exists"})

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    cur.execute("SELECT * FROM users WHERE username=%s AND password=%s",
                (data["username"], data["password"]))
    user = cur.fetchone()
    if user:
        return jsonify({"ok": True})
    return jsonify({"ok": False, "msg": "Wrong username or password"})

@app.route("/upload", methods=["POST"])
def upload():
    data = request.json
    cur.execute("INSERT INTO files (username, filename, filesize) VALUES (%s, %s, %s)",
                (data["username"], data["filename"], data["filesize"]))
    conn.commit()
    return jsonify({"ok": True})

@app.route("/files/<username>")
def get_files(username):
    cur.execute("SELECT id, filename, filesize, uploaded_at FROM files WHERE username=%s ORDER BY uploaded_at DESC",
                (username,))
    rows = cur.fetchall()
    files = [{"id": r[0], "filename": r[1], "filesize": r[2], "date": str(r[3])} for r in rows]
    return jsonify(files)

@app.route("/delete/<int:file_id>", methods=["DELETE"])
def delete(file_id):
    cur.execute("DELETE FROM files WHERE id=%s", (file_id,))
    conn.commit()
    return jsonify({"ok": True})

if __name__ == "__main__":
    app.run(debug=True)