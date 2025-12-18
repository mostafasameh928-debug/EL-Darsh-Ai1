document.addEventListener('DOMContentLoaded', () => {
    // تعريف العناصر
    const sendBtn = document.getElementById('sendBtn');
    const userInput = document.getElementById('userInput');
    const aiText = document.getElementById('ai-text');
    const imageUpload = document.getElementById('imageUpload');
    const previewArea = document.getElementById('image-preview-area');
    const micBtn = document.getElementById('micBtn');
    const speakBtn = document.getElementById('speakBtn');
    const copyBtn = document.getElementById('copyBtn');
    const welcomeSection = document.getElementById('welcome-section');
    const chatWindow = document.getElementById('chat-window');

    let selectedImageBase64 = null;

    // وظيفة الإرسال الأساسية
    async function generateResponse() {
        const prompt = userInput.value.trim();
        if (!prompt && !selectedImageBase64) return;

        welcomeSection.style.display = 'none';
        chatWindow.style.display = 'block';
        aiText.innerHTML = "جاري التفكير...";

        try {
            const response = await fetch("https://text.pollinations.ai/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: [{
                        role: "user",
                        content: selectedImageBase64 ?
                            [{ type: "text", text: prompt || "حلل الصورة" }, { type: "image_url", image_url: { url: selectedImageBase64 } }] : prompt
                    }],
                    model: "openai"
                })
            });
            const result = await response.text();
            aiText.innerHTML = marked.parse(result);
        } catch (e) {
            aiText.innerHTML = "خطأ في الاتصال، حاول مجدداً.";
        } finally {
            userInput.value = "";
            selectedImageBase64 = null;
            previewArea.innerHTML = "";
            sendBtn.classList.remove('active');
        }
    }

    // تفعيل الأزرار بعد التحقق من وجودها
    if (sendBtn) sendBtn.onclick = generateResponse;
    if (userInput) {
        userInput.onkeypress = (e) => { if (e.key === 'Enter') generateResponse(); };
        userInput.oninput = () => { userInput.value.trim() ? sendBtn.classList.add('active') : sendBtn.classList.remove('active'); };
    }

    if (imageUpload) {
        imageUpload.onchange = (e) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                selectedImageBase64 = ev.target.result;
                previewArea.innerHTML = `<img src="${selectedImageBase64}" style="width:100px; border-radius:10px;">`;
                sendBtn.classList.add('active');
            };
            reader.readAsDataURL(e.target.files[0]);
        };
    }

    if (micBtn) {
        micBtn.onclick = () => {
            const rec = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
            rec.lang = 'ar-SA';
            rec.start();
            micBtn.style.fill = "red";
            rec.onresult = (e) => { userInput.value = e.results[0][0].transcript; generateResponse(); };
            rec.onend = () => { micBtn.style.fill = "white"; };
        };
    }

    if (speakBtn) {
        speakBtn.onclick = () => {
            const s = new SpeechSynthesisUtterance(aiText.innerText);
            s.lang = 'ar-SA';
            window.speechSynthesis.speak(s);
        };
    }

    if (copyBtn) {
        copyBtn.onclick = () => {
            navigator.clipboard.writeText(aiText.innerText);
            copyBtn.innerText = "تم النسخ!";
            setTimeout(() => copyBtn.innerText = "نسخ الرد", 2000);
        };
    }
});