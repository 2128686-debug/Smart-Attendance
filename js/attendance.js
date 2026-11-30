import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getDatabase,
    ref,
    set,
    get
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";
import {
    getAuth,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCorjv9bMAp3elEvJzWiGS9YyayZteyP3M",
    authDomain: "smart-attendance-cc355.firebaseapp.com",
    databaseURL: "https://smart-attendance-cc355-default-rtdb.firebaseio.com",
    projectId: "smart-attendance-cc355",
    storageBucket: "smart-attendance-cc355.firebasestorage.app",
    messagingSenderId: "379067761367",
    appId: "1:379067761367:web:291dba175bcf467622e692"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

const attendanceForm = document.getElementById("attendanceForm");
const message = document.getElementById("message");

const params = new URLSearchParams(window.location.search);
const sessionCode = params.get("session");

if (!sessionCode) {
    message.textContent = "Invalid attendance link!";
    attendanceForm.style.display = "none";
}

attendanceForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const studentID = document.getElementById("studentID").value.trim();
    const studentName = document.getElementById("studentName").value.trim();

    if (!studentID || !studentName || !sessionCode) {
        message.textContent = "Please fill in all fields.";
        return;
    }

    try {
        message.textContent = "Submitting...";

        const result = await signInAnonymously(auth);
        const uid = result.user.uid;
        const statusRef = ref(database, "sessions/" + sessionCode + "/status");
const statusSnapshot = await get(statusRef);

if (!statusSnapshot.exists() || statusSnapshot.val() !== "open") {
    message.textContent = "Attendance is closed!";
    return;
}
const classNameRef = ref(
    database,
    "sessions/" + sessionCode + "/className"
);

const classNameSnapshot = await get(classNameRef);
const className = classNameSnapshot.val();

       const attendanceRef = ref(
    database,
    "sessions/" + sessionCode + "/attendance/" + studentID
);

        await set(attendanceRef, {
    studentID: studentID,
    studentName: studentName,
    className: className,
    submittedAt: new Date().toISOString()
});

        message.textContent = "Attendance saved successfully!";
        attendanceForm.reset();

    } catch (error) {
    console.error(error);

    if (error.code === "PERMISSION_DENIED" ||
        error.code === "permission-denied") {
        message.textContent = "You have already submitted your attendance!";
    } else {
        message.textContent = "Error: " + error.message;
    }
}
});