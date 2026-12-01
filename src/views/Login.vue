<template>
    <section class="forms__container">
        <section v-if="!showRegister" class="form__container">
            <h1>Iniciar sesión</h1>
            <form @submit.prevent="login" class="form">
                <fieldset class="form__row" id="formEmailContainer">
                    <div class="form__column__small">
                        <label for="formEmail" class="form__label">Email</label>
                    </div>
                    <div class="form__column__big">
                        <input type="text" v-model.trim="loginFormEmail" id="loginFormEmail" name="email" ref="loginFormEmail" class="form__input" @blur="validateField(this.$refs.loginFormEmail)">
                    </div>
                </fieldset>
                <fieldset class="form__row">
                    <div class="form__column__small">
                        <label for="formPassword" class="form__label">Contraseña</label>
                    </div>
                    <div class="form__column__big">
                        <input type="password" v-model.trim="loginFormPassword" id="loginFormPassword" name="contraseña" ref="loginFormPassword" class="form__input" @blur="validateField(this.$refs.loginFormPassword)">
                    </div>
                </fieldset>
                <fieldset class="form__row">
                    <button @submit="login" class="form__button" ref="loginSubmitButton" disabled>Login</button>
                </fieldset>
                <fieldset class="form__row">
                    <router-link class="form__button" ref="showRegister" :to="{name:'Register'}">¿No tienes una cuenta? Regístrate</router-link>
                </fieldset>
            </form>
        </section>
    </section>
    
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    import { render, h } from 'vue'
    import FormError from "../components/FormError.vue"
    const cookies = useCookies(["token"])

    export default {
        data() {
            return {
                loginFormEmail: "",
                loginFormPassword: "",
            }
        },
        methods: {
            async login() {
                    const data = await fetch('http://localhost:8080/api/users/login', {
                    method: "post",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: new URLSearchParams({
                        email: this.loginFormEmail,
                        password: this.loginFormPassword,
                    })
                })
                const response = await data.json()
                if (data.status === 200) {
                    cookies.set("token", response.token, {maxAge: 86400, sameSite: "strict", path:"/"})
                    this.$router.push("/")
                }
                else {
                    this.createLoginError(data.status)
                }
            },
            validateField(field) {
                const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                if (field.value === "") {
                    this.createFormError(`Error, el campo ${field.name} debe tener un valor`, field.parentElement)
                    return
                }
                else if (field.name === "email" && !field.value.toLowerCase().match(emailRegex)) {
                    this.createFormError(`Error, el campo ${field.name} debe contener un email válido`, field.parentElement)
                    return
                }
                this.removeFormError()
                this.activateLoginSubmitButton(emailRegex)
            },
            //No hay registerOK?
            createLoginOK() {
                const formError = h(FormError, {message: 'Usuario loggeado con éxito'})
                render(formError, this.$el)
            },
            createLoginError(statusCode) {
                let message = "Error"
                switch(statusCode) {
                    case 403:
                        message = "Credenciales incorrectas"
                        break;
                    case 400:
                        message = "Los datos introducidos en el formulario no son válidos"
                        break;
                }
                const formError = h(FormError, {message: message})
                render(formError, this.$el)
            },
            createFormError(message, location) {
                this.deactivateLoginSubmitButton()
                const formError = h(FormError, {message: message})
                render(formError, location)
            },
            removeFormError() {
                const formError = document.querySelectorAll("#formError")
                formError.forEach((error) => {
                    error.remove()
                })
            },
            activateLoginSubmitButton(emailRegex) {
                if (this.$refs.loginFormEmail.value.toLowerCase().match(emailRegex) && this.$refs.loginFormPassword.value !== "") {
                    this.$refs.loginSubmitButton.removeAttribute("disabled")
                }
            },
            deactivateLoginSubmitButton() {
                this.$refs.loginSubmitButton.setAttribute("disabled", true)
            },
            
        }
    }
</script>