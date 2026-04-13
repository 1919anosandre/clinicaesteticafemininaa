// 🚀 Espera o HTML carregar
document.addEventListener("DOMContentLoaded", () => {

    // =========================
    // 🟢 HORÁRIO DE FUNCIONAMENTO
    // =========================
    const exibir_on_of = document.getElementById('horario-funcionamento');

    if (exibir_on_of) {
        const agora = new Date();
        const hora = agora.getHours();
        const dia = agora.getDay();

        if (dia === 5 || dia === 6) {
            exibir_on_of.textContent = 'Fechado';
            exibir_on_of.style.color = 'red';
        } else if (hora >= 8 && hora <= 18) {
            exibir_on_of.textContent = 'Aberto';
            exibir_on_of.style.color = 'green';
        } else {
            exibir_on_of.textContent = 'Fechado';
            exibir_on_of.style.color = 'red';
        }
    }

    // =========================
    // 💬 FEEDBACK ROTATIVO
    // =========================
    let currentFeedbackIndex = 0;
    const feedbacks = document.querySelectorAll('.feedback');

    function showFeedback(index) {
        feedbacks.forEach((f, i) => {
            f.style.display = (i === index) ? 'block' : 'none';
        });
    }

    function changeFeedback(direction) {
        currentFeedbackIndex += direction;
        if (currentFeedbackIndex < 0) currentFeedbackIndex = feedbacks.length - 1;
        if (currentFeedbackIndex >= feedbacks.length) currentFeedbackIndex = 0;
        showFeedback(currentFeedbackIndex);
    }

    if (feedbacks.length > 0) {
        showFeedback(0);
        setInterval(() => changeFeedback(1), 5000);
    }

    // =========================
    // 👤 MODAL USUÁRIO
    // =========================
    const usuarioIcon = document.getElementById('usuario');
    const modal = document.getElementById('profileModal');
    const closeModal = document.getElementById('closeModal');

    if (usuarioIcon && modal) {
        usuarioIcon.addEventListener('click', () => {
            modal.style.display = 'block';
        });
    }

    if (closeModal && modal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    // =========================
    // 📝 COMENTÁRIOS
    // =========================
    const formAvaliacoes = document.getElementById('form-mensagem');
    const enviarMensagem = document.getElementById('mensagem');
    const mensagemEnviada = document.getElementById('mensagens-exibidas');

    function exibirComentarios() {
        const comentarios = JSON.parse(localStorage.getItem('comentarios')) || [];

        if (mensagemEnviada) {
            mensagemEnviada.innerHTML = comentarios.map(c =>
                `<p><strong>${c.usuario}</strong>: ${c.mensagem}</p>`
            ).join('<hr>');
        }
    }

    if (formAvaliacoes) {
        formAvaliacoes.addEventListener('submit', (event) => {
            event.preventDefault();

            const nomeUsuario = document.getElementById("nome");

            const novoComentario = {
                usuario: nomeUsuario ? nomeUsuario.value : "Anônimo",
                mensagem: enviarMensagem.value
            };

            const comentarios = JSON.parse(localStorage.getItem('comentarios')) || [];
            comentarios.push(novoComentario);

            localStorage.setItem('comentarios', JSON.stringify(comentarios));

            exibirComentarios();
            formAvaliacoes.reset();
        });
    }

    exibirComentarios();

    // =========================
    // 👤 PERFIL (AGORA FUNCIONANDO)
    // =========================
    const email = document.getElementById("email");
    const telefone = document.getElementById("telefone");
    const limpar = document.getElementById("limpar");
    const editar = document.getElementById("editButton");
    const formPerfil = document.getElementById("profileModal");

    function bloquear() {
        email.readOnly = true;
        telefone.readOnly = true;
    }

    function liberar() {
        email.readOnly = false;
        telefone.readOnly = false;
    }

    function carregarPerfil() {
        const dados = JSON.parse(localStorage.getItem("usuario"));

        if (dados) {
            email.value = dados.email || "";
            telefone.value = dados.telefone || "";

            bloquear();
        } else {
            liberar();
        }
    }

    if (formPerfil) {
        formPerfil.addEventListener("submit", (e) => {
            e.preventDefault();

            const dados = {
                email: email.value,
                telefone: telefone.value
            };

            localStorage.setItem("usuario", JSON.stringify(dados));
            alert("Salvo!");

            bloquear();
        });
    }

    if (limpar) {
        limpar.addEventListener("click", () => {
            localStorage.removeItem("usuario");

            email.value = "";
            telefone.value = "";

            liberar();
        });
    }

    if (editar) {
        editar.addEventListener("click", liberar);
    }

    carregarPerfil();

    // =========================
    // 📸 IMAGEM
    // =========================
    const inputFile = document.querySelector("#picture__input");
    const pictureImage = document.querySelector(".picture__image");
    const changePictureButton = document.querySelector("#changePictureButton");

    function loadSavedImage() {
        const saved = localStorage.getItem("savedPicture");

        if (saved && pictureImage) {
            const img = document.createElement("img");
            img.src = saved;
            img.classList.add("picture__img");

            pictureImage.innerHTML = "";
            pictureImage.appendChild(img);
        }
    }

    if (inputFile) {
        inputFile.addEventListener("change", (e) => {
            const file = e.target.files[0];

            if (file) {
                const reader = new FileReader();

                reader.onload = (e) => {
                    localStorage.setItem("savedPicture", e.target.result);
                    loadSavedImage();
                };

                reader.readAsDataURL(file);
            }
        });
    }

    if (changePictureButton && inputFile) {
        changePictureButton.addEventListener("click", () => {
            inputFile.click();
        });
    }

    loadSavedImage();

    // =========================
    // 🍔 MENU
    // =========================
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.querySelector('nav ul');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('show');
        });
    }

});