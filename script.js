let finalImage = null;

/* ================== ENCODE ================== */
function encode() {
    const imageFile = document.getElementById("encodeImage").files[0];
    const secretText = document.getElementById("watermark").value;

    if (!imageFile || secretText.trim() === "") {
        alert("Please choose an image and enter a secret message.");
        return;
    }

    const reader = new FileReader();
    reader.onload = e => {
        const img = new Image();
        img.onload = () => encodeLSB(img, secretText);
        img.src = e.target.result;
    };
    reader.readAsDataURL(imageFile);
}

function encodeLSB(image, text) {
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");

    const fullCanvas = document.createElement("canvas");
    const fullCtx = fullCanvas.getContext("2d");

    fullCanvas.width = image.width;
    fullCanvas.height = image.height;
    fullCtx.drawImage(image, 0, 0);

    const imgData = fullCtx.getImageData(0, 0, image.width, image.height);
    const pixels = imgData.data;

    const stopKey = text + "|||STOP|||";
    let binary = "";

    for (let ch of stopKey) {
        binary += ch.charCodeAt(0).toString(2).padStart(8, "0");
    }

    if (binary.length > pixels.length / 4) {
        alert("Message too long for this image.");
        return;
    }

    for (let i = 0; i < binary.length; i++) {
        pixels[i * 4] = (pixels[i * 4] & 254) | parseInt(binary[i]);
    }

    fullCtx.putImageData(imgData, 0, 0);
    finalImage = fullCanvas.toDataURL("image/png");

    canvas.width = image.width;
    canvas.height = image.height;
    ctx.drawImage(fullCanvas, 0, 0);

    alert("Message hidden successfully!");
}

/* ================== DOWNLOAD ================== */
function download() {
    if (!finalImage) {
        alert("No encoded image available!");
        return;
    }

    const a = document.createElement("a");
    a.href = finalImage;
    a.download = "encoded_image.png";
    a.click();
}

/* ================== DECODE ================== */
function decode() {
    const imageFile = document.getElementById("decodeImage").files[0];
    if (!imageFile) {
        alert("Please select an encoded image.");
        return;
    }

    const reader = new FileReader();
    reader.onload = e => {
        const img = new Image();
        img.onload = () => decodeLSB(img);
        img.src = e.target.result;
    };
    reader.readAsDataURL(imageFile);
}

function decodeLSB(image) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = image.width;
    canvas.height = image.height;
    ctx.drawImage(image, 0, 0);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;

    let binary = "";
    for (let i = 0; i < pixels.length; i += 4) {
        binary += (pixels[i] & 1);
    }

    let text = "";
    for (let i = 0; i < binary.length; i += 8) {
        const char = String.fromCharCode(parseInt(binary.substr(i, 8), 2));
        text += char;
        if (text.endsWith("|||STOP|||")) break;
    }

    text = text.replace("|||STOP|||", "").trim();
    const finalText = text || "No hidden message detected.";

    document.getElementById("result").textContent = finalText;

    // 🔊 AUTO SPEAK
    speakText(finalText);
}

/* ================== AI TEXT TO SPEECH ================== */
function speakText(message) {
    if (!message || message === "No hidden message detected.") return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = "en-US";
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}
