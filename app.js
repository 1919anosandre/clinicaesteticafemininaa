import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, Timestamp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { sendPasswordResetEmail, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";

// ===== FIREBASE CONFIG =====
const firebaseConfig = {
    apiKey: "AIzaSyA5c3UxBxCwhzc_8VrRL0Kr5iidhDXuMIc",
    authDomain: "clinica-estetica-484fa.firebaseapp.com",
    projectId: "clinica-estetica-484fa",
    storageBucket: "clinica-estetica-484fa.firebasestorage.app",
    messagingSenderId: "84922827873",
    appId: "1:84922827873:web:a6efc62251e4ea3ed19620"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// ===== EXECUTA APÓS DOM CARREGADO =====
window.addEventListener('DOMContentLoaded', () => {

    // ===== ELEMENTOS =====
    const botaoGoogle = document.querySelector('.signInGoogleBtn');
    const profileModal = document.getElementById('profileModal');
    const editButton = document.getElementById('editButton');
    const limparButton = document.getElementById('limpar');
    const profileForm = document.getElementById('profileForm');
    const signInBtn = document.getElementById("signInBtn");
    const signUpBtn = document.getElementById("signUpBtn");
    const forgotLink = document.getElementById("forgotPasswordLink");
    const resetByEmail = document.getElementById("resetByEmail");
    const resetByPhone = document.getElementById("resetByPhone");

    // ===== FUNÇÕES AUXILIARES =====
    function bloquearCampos() {
        const email = document.getElementById('email');
        const telefone = document.getElementById('telefone');
        if (email) email.disabled = true;
        if (telefone) telefone.disabled = true;
    }

    function liberarCampos() {
        const email = document.getElementById('email');
        const telefone = document.getElementById('telefone');
        if (email) email.disabled = false;
        if (telefone) telefone.disabled = false;
    }

    function preencherPerfilGoogle(usuario) {
        const email = document.getElementById('email');
        const pictureImage = document.querySelector('.picture__image');
        if (email) email.value = usuario.email || '';
        if (pictureImage) pictureImage.innerHTML = usuario.foto ? `<img src="${usuario.foto}" class="picture__img">` : 'Carregar imagem';
        bloquearCampos();
    }

    function carregarPerfil() {
        const dados = JSON.parse(localStorage.getItem('usuario'));
        if (!dados) return;
        const email = document.getElementById('email');
        const pictureImage = document.querySelector('.picture__image');
        if (email) email.value = dados.email || '';
        if (pictureImage && dados.foto) pictureImage.innerHTML = `<img src="${dados.foto}" class="picture__img">`;
        bloquearCampos();
    }

    // ===== LOGIN GOOGLE =====
    if (botaoGoogle) {
        botaoGoogle.addEventListener('click', async () => {
            try {
                const resultado = await signInWithPopup(auth, provider);
                const user = resultado.user;

                const usuario = {
                    email: user.email,
                    foto: user.photoURL || ''
                };

                localStorage.setItem('usuario', JSON.stringify(usuario));
                preencherPerfilGoogle(usuario);
                if (profileModal) profileModal.style.display = 'block';

            } catch (error) {
                console.error('Erro no login Google:', error);
                alert("Falha no login Google: " + error.message);
            }
        });
    }

    // ===== CARREGA PERFIL EXISTENTE =====
    carregarPerfil();

    // ===== BOTÕES EDITAR / LIMPAR =====
    if (editButton) editButton.addEventListener('click', liberarCampos);

    if (limparButton) limparButton.addEventListener('click', () => {
        localStorage.removeItem('usuario');
        const email = document.getElementById('email');
        const telefone = document.getElementById('telefone');
        const pictureImage = document.querySelector('.picture__image');
        if (email) email.value = '';
        if (telefone) telefone.value = '';
        if (pictureImage) pictureImage.innerHTML = 'Carregar imagem';
        liberarCampos();
    });

    // ===== SALVAR PERFIL =====
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const usuario = {
                nome: document.getElementById('nome')?.value || '',
                email: document.getElementById('email')?.value || '',
                foto: localStorage.getItem('savedPicture') || ''
            };
            localStorage.setItem('usuario', JSON.stringify(usuario));
            bloquearCampos();
            alert('Perfil salvo!');
        });
    }
// ===== CADASTRO EMAIL/SENHA =====
if (signUpBtn) {
    signUpBtn.addEventListener("click", async () => {
        const email = document.getElementById("email")?.value || '';
        const password = document.getElementById("password")?.value || '';
        if (!email || !password) {
            alert("Preencha todos os campos!");
            return;
        }

        try {
            const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseConfig.apiKey}`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({email, password, returnSecureToken: true})
            });
            const data = await res.json();
            if (data.error) {
                alert(data.error.message);
                return;
            }

            // Salva os dados do usuário no localStorage
            const usuario = {
                email: email,
                foto: "https://via.placeholder.com/100" // foto padrão
            };
            localStorage.setItem('usuario', JSON.stringify(usuario));

            // Preenche o profile modal automaticamente
            preencherPerfilGoogle(usuario);
            if (profileModal) profileModal.style.display = 'block';

            alert("Cadastro realizado com sucesso!");
        } catch (err) {
            alert("Erro ao cadastrar: " + err.message);
        }
    });
}

// ===== LOGIN EMAIL/SENHA =====
if (signInBtn) {
    signInBtn.addEventListener("click", async () => {
        const email = document.getElementById("email")?.value || '';
        const password = document.getElementById("password")?.value || '';

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);

            // Tenta carregar dados do localStorage
            let usuario = JSON.parse(localStorage.getItem('usuario'));
            if (!usuario || usuario.email !== email) {
                // Se não tiver, cria um padrão
                usuario = {
                    email: email,
                    foto: "https://via.placeholder.com/100"
                };
                localStorage.setItem('usuario', JSON.stringify(usuario));
            }

            preencherPerfilGoogle(usuario);
            if (profileModal) profileModal.style.display = 'block';

            alert("Login bem-sucedido!");
        } catch (error) {
            alert(error.message);
        }
    });
}

    // ===== RESET DE SENHA =====
    if (forgotLink) {
        forgotLink.addEventListener("click", () => {
            const resetOptions = document.getElementById("resetOptions");
            if (resetOptions) resetOptions.style.display = "block";
        });
    }

    if (resetByEmail) {
        resetByEmail.addEventListener("click", () => {
            const email = document.getElementById("email")?.value || '';
            if (!email) return alert("Informe seu e-mail!");
            sendPasswordResetEmail(auth, email)
                .then(() => alert("E-mail de recuperação enviado!"))
                .catch(err => alert("Erro: " + err.message));
        });
    }

    if (resetByPhone) {
        resetByPhone.addEventListener("click", () => {
            const phone = prompt("Informe seu número (com DDD):");
            if (!phone) return alert("Número obrigatório!");
            alert(`Código de verificação será enviado para ${phone}`);
        });
    }

    // ===== EXIBIR PERFIL QUANDO LOGADO =====
    onAuthStateChanged(auth, (user) => {
        if (user) {
            const nomeUsuario = user.displayName || "Usuário Anônimo";
            const fotoUsuario = user.photoURL || "https://via.placeholder.com/50";
            const emailUsuario = user.email || "email não disponível";

            const profilePhoto = document.getElementById("profile-photo");
            const profileName = document.getElementById("profile-name");
            const profileEmail = document.getElementById("profile-email");

            if (profilePhoto) profilePhoto.src = fotoUsuario;
            if (profileName) profileName.innerText = nomeUsuario;
            if (profileEmail) profileEmail.innerText = emailUsuario;
        }
    });

});