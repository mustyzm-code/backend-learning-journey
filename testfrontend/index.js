const API_URL = "http://localhost:3000";



async function register(event){
    event.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${API_URL}/register`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })});

            const data = await response.json()

            if(!response.ok){
                alert(data.message || "Giriş Başarısız")
                return false 
            }
            alert (`Başarıyla Kayıt oldunuz username: "${username}`)
            window.location.href = "index.html";
            return true
}



catch(err){
    console.error("Register hatası:", err);
    alert("Sunucuya bağlanılamadı!");
    return false
}
}

async function profile(event){
    event.preventDefault()
    try {
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Önce giriş yapmalısın!");
            return;
        }
    
        const response = await fetch(`${API_URL}/profile`, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });
        const data = await response.json();

        if (!response.ok) {

            if (response.status === 401) {
                alert("Oturum geçersiz veya süresi dolmuş!");
            }
            else {
                alert(data.message || "Bir hata oluştu!");
            }

            return;
        }

        document.getElementById("result").textContent =
            JSON.stringify(data, null, 4);
    }

    catch (error) {

        console.error("Profil Hatası:", error);
        alert("Sunucuya bağlanılamadı!");

    }
}



// LOGIN
async function login(event) {

    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {

        const response = await fetch(`${API_URL}/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Giriş başarısız!");
            return;
        }

        if (!data.token) {
            alert("Backend token döndürmedi!");
            return;
        }

        localStorage.setItem("token", data.token);

        alert("Giriş başarılı!");

    } catch (error) {

        console.error("Login hatası:", error);
        alert("Sunucuya bağlanılamadı!");

    }

}


// GET ALL STUDENTS
async function getAllStudents() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Önce giriş yapmalısın!");
        return;
    }

    try {

        const response = await fetch(`${API_URL}/students/allstudents`, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();

        if (!response.ok) {

            if (response.status === 401) {
                alert("Oturum geçersiz veya süresi dolmuş!");
            }

            else if (response.status === 403) {
                alert("Bu işlem için admin yetkisi gerekiyor!");
            }

            else {
                alert(data.message || "Bir hata oluştu!");
            }

            return;
        }

        document.getElementById("result").textContent =
            JSON.stringify(data, null, 4);

    } catch (error) {

        console.error("Öğrenci getirme hatası:", error);
        alert("Sunucuya bağlanılamadı!");

    }

}


// LOGOUT
function logout() {
    const token = localStorage.getItem("token");

    if(!token){
        alert("Henüz Giriş Yapmadınız.")
        return
    }
    localStorage.removeItem("token");
    document.getElementById("result").textContent =
        "Oturum kapatıldı.";
    alert("Başarıyla çıkış yapıldı!");
    window.location.href("register.html")
}


const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const getStudentsBtn = document.getElementById("getStudentsBtn");
const logoutBtn = document.getElementById("logoutBtn");
const getProfile = document.getElementById("getProfile")
if (registerForm) {
    registerForm.addEventListener("submit", register);
}

if(getProfile){
    getProfile.addEventListener("click", profile)
}


if (loginForm) {
    loginForm.addEventListener("submit", login);
}

if (getStudentsBtn) {
    getStudentsBtn.addEventListener("click", getAllStudents);
}

if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
}