import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
    getDatabase,
    ref,
    onValue,
    set,
    get
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";
const firebaseConfig = {
    apiKey: "AIzaSyCorjv9bMAp3elEvJzWiGS9YyayZteyP3M",
    authDomain: "smart-attendance-cc355.firebaseapp.com",
    databaseURL: "https://smart-attendance-cc355-default-rtdb.firebaseio.com",
    projectId: "smart-attendance-cc355",
    storageBucket: "smart-attendance-cc355.firebasestorage.app",
    messagingSenderId: "379067761367",
    appId: "1:379067761367:web:291dba175bcf467622e692",
    measurementId: "G-PQL31R0QTJ"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

loginButton.addEventListener("click", async function() {
    const email = document.getElementById("teacherEmail").value;
    const password = document.getElementById("teacherPassword").value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        loginMessage.textContent = "Login successful!";
    } catch (error) {
        loginMessage.textContent = "Login failed: " + error.message;
    }
});
onAuthStateChanged(auth, function(user) {
    const teacherLogin = document.getElementById("teacherLogin");
    const teacherDashboard = document.getElementById("teacherDashboard");

    if (user && user.uid === "KUKILyM8x1hYa5Mj01vLimzuiqB3") {
        teacherLogin.style.display = "none";
        teacherDashboard.style.display = "block";
    } else {
        teacherLogin.style.display = "block";
        teacherDashboard.style.display = "none";
    }
});
const startButton = document.getElementById("startClass");
const endButton = document.getElementById("endClass");
const qrArea = document.getElementById("qrArea");
const status = document.getElementById("status");

let attendanceActive = false;
let stopListening = null;
let currentSessionCode = null;
function listenToAttendance(sessionCode) {
    const attendanceTable = document.getElementById("attendanceTable");

    if (stopListening) {
        stopListening();
    }

    const attendanceRef = ref(
        database,
        "sessions/" + sessionCode + "/attendance"
    );

    stopListening = onValue(attendanceRef, (snapshot) => {
        attendanceTable.innerHTML = "";

        if (!snapshot.exists()) {
            const row = attendanceTable.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 3;
            cell.textContent = "No attendance yet";
            return;
        }

        snapshot.forEach((studentSnapshot) => {
            const student = studentSnapshot.val();
            const row = attendanceTable.insertRow();

            row.insertCell().textContent = student.className || "N/A";
row.insertCell().textContent = student.studentName;
row.insertCell().textContent = student.studentID;
row.insertCell().textContent =
    new Date(student.submittedAt).toLocaleTimeString();
        });
    });
}
async function startAttendance() {
    if (attendanceActive) return;
const className = document.getElementById("className").value.trim();
document.getElementById("displayClassName").textContent =
    "Current Class: " + className;
    if (!className) {
        status.textContent = "Please enter class name!";
        return;
    }
    attendanceActive = true;

    // Create a new session code
    const sessionCode = crypto.randomUUID();
    currentSessionCode = sessionCode;
await set(ref(database, "sessions/" + sessionCode + "/status"), "open");
await set(
    ref(database, "sessions/" + sessionCode + "/className"),
    className
);
listenToAttendance(sessionCode);
    qrArea.innerHTML = "";

   const attendanceURL = new URL("attendance.html", window.location.href);
attendanceURL.searchParams.set("session", sessionCode);

    new QRCode(qrArea, {
       text: attendanceURL.toString(),
        width: 200,
        height: 200
    });

    status.textContent = "Attendance is now open!";
}

async function stopAttendance() {
    if (!attendanceActive) return;

    attendanceActive = false;

    if (currentSessionCode) {
        await set(
            ref(database, "sessions/" + currentSessionCode + "/status"),
            "closed"
        );
    }

    if (stopListening) {
        stopListening();
        stopListening = null;
    }

    qrArea.innerHTML = "<p>Attendance session ended.</p>";
    status.textContent = "Attendance closed!";
}

startButton.addEventListener("click", startAttendance);
endButton.addEventListener("click", stopAttendance);
const logoutButton = document.getElementById("logoutButton");

logoutButton.addEventListener("click", async function() {
    try {
        if (attendanceActive) {
            await stopAttendance();
        }

        await signOut(auth);

    } catch (error) {
        console.error(error);
        status.textContent = "Logout failed. Please try again.";
    }
});
