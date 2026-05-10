const API = "http://localhost:5000";

function show(tab) {
    document.getElementById("login").style.display    = tab === "login"    ? "block" : "none";
    document.getElementById("register").style.display = tab === "register" ? "block" : "none";
    document.getElementById("btn-login").className    = tab === "login"    ? "active" : "";
    document.getElementById("btn-register").className = tab === "register" ? "active" : "";
}

async function register() {
    const username = document.getElementById("r-user").value.trim();
    const password = document.getElementById("r-pass").value.trim();
    if (!username || !password) return showMsg("Fill all fields");
    const res  = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.ok) showMsg("Registered! Please login.", true);
    else showMsg(data.msg);
}

async function login() {
    const username = document.getElementById("l-user").value.trim();
    const password = document.getElementById("l-pass").value.trim();
    if (!username || !password) return showMsg("Fill all fields");
    const res  = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (data.ok) {
        localStorage.setItem("user", username);
        window.location.href = "dashboard.html";
    } else {
        showMsg(data.msg);
    }
}

function logout() {
    localStorage.removeItem("user");
    window.location.href = "index.html";
}

function showMsg(text, green = false) {
    const el = document.getElementById("msg");
    if (el) { el.textContent = text; el.className = green ? "msg green" : "msg"; }
}

function loadDashboard() {
    const user = localStorage.getItem("user");
    if (!user) { window.location.href = "index.html"; return; }
    document.getElementById("welcome").textContent = "👤 " + user;
    loadFiles();
}

async function uploadFile() {
    const user  = localStorage.getItem("user");
    const input = document.getElementById("fileInput");
    const file  = input.files[0];
    if (!file) return showUploadMsg("Please select a file first");
    const res  = await fetch(`${API}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: user,
            filename: file.name,
            filesize: formatSize(file.size)
        })
    });
    const data = await res.json();
    if (data.ok) {
        showUploadMsg("File uploaded successfully!", true);
        input.value = "";
        loadFiles();
    }
}

async function loadFiles() {
    const user  = localStorage.getItem("user");
    const res   = await fetch(`${API}/files/${user}`);
    const files = await res.json();
    const tbody = document.getElementById("fileList");
    const empty = document.getElementById("empty-msg");
    tbody.innerHTML = "";
    if (files.length === 0) { empty.style.display = "block"; return; }
    empty.style.display = "none";
    files.forEach(f => {
        const date = f.date.split(".")[0];
        tbody.innerHTML += `
            <tr>
                <td>📄 ${f.filename}</td>
                <td>${f.filesize}</td>
                <td>${date}</td>
                <td><button class="del-btn" onclick="deleteFile(${f.id})">🗑 Delete</button></td>
            </tr>`;
    });
}

async function deleteFile(id) {
    if (!confirm("Delete this file?")) return;
    await fetch(`${API}/delete/${id}`, { method: "DELETE" });
    loadFiles();
}

function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function showUploadMsg(text, green = false) {
    const el = document.getElementById("upload-msg");
    if (el) { el.textContent = text; el.className = green ? "msg green" : "msg"; }
}

if (document.getElementById("fileList")) loadDashboard();