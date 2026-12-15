<template>
    <section class="forms__container">
        <section class="form__container">
            <h1>Iniciar sesión</h1>
            <form @submit.prevent="login" class="form">
                <fieldset class="form__row" id="formEmailContainer">
                    <div class="form__column__small">
                        <label for="formEmail" class="form__label">Email</label>
                    </div>
                    <div class="form__column__big">
                        <input type="text" v-model.trim="loginFormEmail" id="loginFormEmail" name="email" ref="loginFormEmail" class="form__input" @blur="validateField(this.$refs.loginFormEmail)">
                        <div>
                            <span v-if="error.email">{{ error.email }}</span>
                        </div>
                    </div>
                </fieldset>
                <fieldset class="form__row">
                    <div class="form__column__small">
                        <label for="formPassword" class="form__label">Contraseña</label>
                    </div>
                    <div class="form__column__big">
                        <input type="password" v-model.trim="loginFormPassword" id="loginFormPassword" name="password" ref="loginFormPassword" class="form__input" @blur="validateField(this.$refs.loginFormPassword)">
                        <div>
                            <span v-if="error.password">{{ error.password }}</span>
                        </div>
                    </div>
                </fieldset>
                <fieldset class="form__row">
                    <button @submit="login" class="form__button" ref="loginSubmitButton" disabled>Login</button>
                    <div>
                        <span v-if="error.login">{{ error.login }}</span>
                    </div>
                </fieldset>
                <fieldset class="form__row">
                    <router-link class="form__button" :to="{name:'register'}">¿No tienes una cuenta? Regístrate</router-link>
                </fieldset>
            </form>
        </section>
    </section>
    
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    const cookies = useCookies(["token"])

    export default {
        data() {
            return {
                loginFormEmail: "",
                loginFormPassword: "",
                error: {}
            }
        },
        methods: {
            async login() {
                try {
                        const data = await fetch('http://localhost:8080/api/users/login', {
                        method: "post",
                        headers: {
                            'Accept': '*/*',
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            email: this.loginFormEmail,
                            password: this.loginFormPassword,
                        })
                    })
                    const response = await data.json()
                    if (data.status === 200) {
                        cookies.set("token", response.token, {maxAge: 86400, sameSite: "strict", path:"/", secure: true, httpOnly: true})
                        this.$router.push("/")
                    }
                    else {
                        this.createLoginError(data.status)
                    }
                }
                catch {
                    this.createLoginError(500)
                }
            },
            validateField(field) {
                const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                if (field.value === "") {
                    this.createFormError(`Error, el campo ${field.name} debe tener un valor`, field)
                    return
                }
                else if (field.name === "email" && !field.value.toLowerCase().match(emailRegex)) {
                    this.createFormError(`Error, el campo ${field.name} debe contener un email válido`, field)
                    return
                }
                this.removeFormError(field)
                this.activateLoginSubmitButton(emailRegex)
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
                    case 500:
                        message = "Error desconocido. Por favor inténtelo más tarde"
                        break;
                }
                this.error.login = message
            },
            createFormError(message, location) {
                this.deactivateLoginSubmitButton()
                if (location.name == "email") {
                    this.error.email = message
                }
                if (location.name == "password") {
                    this.error.password = message
                }
            },
            removeFormError(location) {
                if (location.name == "email") {
                    this.error.email = null
                }
                else if (location.name == "password") {
                    this.error.password = null
                }
                else {
                    this.error.login = null
                }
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