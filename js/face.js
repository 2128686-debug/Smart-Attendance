
const video = document.getElementById("video");
const message = document.getElementById("message");

document.getElementById("startCamera")
.addEventListener("click", async () => {

    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "user"
            },
            audio: false
        });

        video.srcObject = stream;

        message.style.color = "green";
        message.textContent = "Camera started successfully!";

    } catch (error) {

        message.style.color = "red";
        message.textContent =
            "Camera error: " + error.message;

    }

});
