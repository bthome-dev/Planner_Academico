function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("users") || "[]");
  } catch (e) {
    return [];
  }
}

function setUsers(list) {
  localStorage.setItem("users", JSON.stringify(list));
}

function setSession(user) {
  localStorage.setItem("session", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("session");
}

function isValidPassword(password) {
  if (!password || password.length < 8) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  return hasUpper && hasNumber && hasSpecial;
}

function updatePasswordRulesUI(password) {
  const ruleLength = document.getElementById("rule-length");
  const ruleUpper = document.getElementById("rule-upper");
  const ruleNumber = document.getElementById("rule-number");
  const ruleSpecial = document.getElementById("rule-special");
  if (!ruleLength || !ruleUpper || !ruleNumber || !ruleSpecial) return;

  function mark(el, ok) {
    el.classList.remove("valid", "invalid");
    el.classList.add(ok ? "valid" : "invalid");
  }

  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  mark(ruleLength, hasLength);
  mark(ruleUpper, hasUpper);
  mark(ruleNumber, hasNumber);
  mark(ruleSpecial, hasSpecial);
}

function isValidEmailFormat(email) {
  if (!email) return false;
  const basic = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return basic.test(email);
}

document.addEventListener("DOMContentLoaded", function () {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const regEmailInput = document.getElementById("regEmail");
  const regPasswordInput = document.getElementById("regPassword");

  if (regEmailInput) {
    const regEmailError = document.getElementById("regEmailError");
    regEmailInput.addEventListener("blur", function () {
      const email = regEmailInput.value.trim();
      if (!email) {
        regEmailError.textContent = "Você esqueceu de informar o e-mail.";
      } else if (!isValidEmailFormat(email)) {
        regEmailError.textContent = "Formato de e-mail inválido. Use algo como aluno@exemplo.com.";
      } else {
        regEmailError.textContent = "";
      }
    });
  }

  if (regPasswordInput) {
    const regPasswordError = document.getElementById("regPasswordError");

    regPasswordInput.addEventListener("input", function () {
      updatePasswordRulesUI(regPasswordInput.value);
    });

    regPasswordInput.addEventListener("blur", function () {
      const password = regPasswordInput.value.trim();

      if (!password) {
        regPasswordError.textContent = "Você esqueceu de informar a senha.";
        updatePasswordRulesUI("");
        return;
      }

      if (!isValidPassword(password)) {
        regPasswordError.textContent = "A senha não atende aos requisitos abaixo:";
        updatePasswordRulesUI(password);
      } else {
        regPasswordError.textContent = "";
      }
    });

    updatePasswordRulesUI("");
  }

  if (loginForm) {
    const loginError = document.getElementById("loginError");
    const loginEmailError = document.getElementById("loginEmailError");
    const loginPasswordError = document.getElementById("loginPasswordError");

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      loginError.textContent = "";
      loginEmailError.textContent = "";
      loginPasswordError.textContent = "";

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      let hasError = false;

      if (!email) {
        loginEmailError.textContent = "Você esqueceu de informar o e-mail.";
        hasError = true;
      } else if (!isValidEmailFormat(email)) {
        loginEmailError.textContent = "Formato de e-mail inválido.";
        hasError = true;
      }

      if (!password) {
        loginPasswordError.textContent = "Você esqueceu de informar a senha.";
        hasError = true;
      }

      if (hasError) return;

      const users = getUsers();
      const found = users.find(u => u.email === email && u.password === password);
      if (!found) {
        loginError.textContent = "E-mail ou senha inválidos.";
        return;
      }

      setSession({ name: found.name, email: found.email });
      window.location.href = "planner.html";
    });
  }

  if (registerForm) {
    const registerError = document.getElementById("registerError");
    const registerSuccess = document.getElementById("registerSuccess");

    const regNameInput = document.getElementById("regName");
    const regConfirmInput = document.getElementById("regConfirm");
    const regNameError = document.getElementById("regNameError");
    const regEmailError = document.getElementById("regEmailError");
    const regPasswordError = document.getElementById("regPasswordError");
    const regConfirmError = document.getElementById("regConfirmError");

    function checkEmptyField(input, errorElement, message) {
      if (!input.value.trim()) {
        errorElement.textContent = message;
        return false;
      }
      errorElement.textContent = "";
      return true;
    }

    regNameInput.addEventListener("blur", function () {
      checkEmptyField(regNameInput, regNameError, "Você esqueceu de informar o nome.");
    });

    regConfirmInput.addEventListener("blur", function () {
      if (!regConfirmInput.value) {
        regConfirmError.textContent = "Confirme sua senha.";
      } else if (regPasswordInput.value && regConfirmInput.value !== regPasswordInput.value) {
        regConfirmError.textContent = "As senhas não conferem.";
      } else {
        regConfirmError.textContent = "";
      }
    });

    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();

      registerError.textContent = "";
      registerSuccess.textContent = "";
      regNameError.textContent = "";
      regEmailError.textContent = "";
      regPasswordError.textContent = "";
      regConfirmError.textContent = "";

      const name = regNameInput.value.trim();
      const email = regEmailInput.value.trim();
      const password = regPasswordInput.value.trim();
      const confirm = regConfirmInput.value;

      let hasError = false;

      if (!name) {
        regNameError.textContent = "Você esqueceu de informar o nome.";
        hasError = true;
      }

      if (!email) {
        regEmailError.textContent = "Você esqueceu de informar o e-mail.";
        hasError = true;
      } else if (!isValidEmailFormat(email)) {
        regEmailError.textContent = "E-mail inválido. Use o formato nome@exemplo.com.";
        hasError = true;
      }

      if (!password) {
        regPasswordError.textContent = "Você esqueceu de informar a senha.";
        hasError = true;
      } else if (!isValidPassword(password)) {
        regPasswordError.textContent = "A senha não atende aos requisitos abaixo:";
        updatePasswordRulesUI(password);
        hasError = true;
      }

      if (!confirm) {
        regConfirmError.textContent = "Confirme sua senha.";
        hasError = true;
      } else if (password && confirm !== password) {
        regConfirmError.textContent = "As senhas não conferem.";
        hasError = true;
      }

      if (hasError) return;

      const users = getUsers();
      const exists = users.some(u => u.email === email);
      if (exists) {
        registerError.textContent = "Já existe um usuário com esse e-mail.";
        return;
      }

      users.push({ name, email, password });
      setUsers(users);

      registerSuccess.textContent = "Cadastro realizado com sucesso! Redirecionando para o login...";
      registerForm.reset();
      updatePasswordRulesUI("");

      setTimeout(function () {
        window.location.href = "index.html";
      }, 1200);
    });
  }
});