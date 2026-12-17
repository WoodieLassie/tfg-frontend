<template>
    <section class="form__container">
            <h1>Registrarse</h1>
            <form @submit.prevent="register" class="form">
                <fieldset class="form__row">
                    <div class="form__column__small">
                        <label for="formEmail" class="form__label">Email</label>
                    </div>
                    <div class="form__column__big">
                        <input type="text" v-model.trim="registerFormEmail" id="registerFormEmail" ref="registerFormEmail" name="email" class="form__input" @blur="validateField(this.$refs.registerFormEmail)">
                    </div>
                    <!--Username fieldset-->
                </fieldset>
                <fieldset class="form__row">
                    <div class="form__column__small">
                        <label for="formUsername" class="form__label">Username</label>
                    </div>
                    <div class="form__column__big">
                        <input type="text" v-model.trim="registerFormUsername" id="registerFormUsername" ref="registerFormUsername" name="username" class="form__input" @blur="validateField(this.$refs.registerFormUsername)">
                    </div>
                </fieldset>
                <fieldset class="form__row">
                    <div class="form__column__small">
                        <label for="formPassword" class="form__label">Contraseña</label>
                    </div>
                    <div class="form__column__big">
                        <input type="password" v-model.trim="registerFormPassword" id="registerFormPassword" ref="registerFormPassword" name="contraseña" class="form__input" @blur="validateField(this.$refs.registerFormPassword)">
                    </div>
                </fieldset>
                <fieldset class="form__row">
                    <button @submit="register" class="form__button" ref="registerSubmitButton" disabled>Registrarse</button>
                </fieldset>
                <fieldset class="form__row">
                    <router-link class="form__button" :to="{name:'login'}">¿Ya tienes una cuenta? Inicia sesión</router-link>
                </fieldset>
            </form>
    </section>
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    const cookies = useCookies(["token"])
    import { render, h } from 'vue'
    import FormError from "../components/FormError.vue"
    export default {
        data() {
            return {
                registerFormEmail: "",
                registerFormUsername: "",
                registerFormPassword: ""
            }
        },
        methods: {
            async register() {
                try{
                    const data = await fetch('http://127.0.0.1:8080/api/users/register', {
                        method: "post",
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                            'Access-Control-Allow-Origin': '*'
                        },
                        body: JSON.stringify({
                            email: this.registerFormEmail,
                            username: this.registerFormUsername,
                            password: this.registerFormPassword,
                        })
                    })
                    if (data.status === 201) {
                        this.createRegisterOK()
                        this.login()
                    }
                    else {
                        this.createRegisterError(data.status)
                    }
                }
                catch {
                    this.createRegisterError(500)
                }
            },
            async login() {
                try {
                    const data = await fetch('http://localhost:8080/api/users/login', {
                        method: "post",
                        headers: {
                            'Accept': '*/*',
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            email: this.registerFormEmail,
                            password: this.registerFormPassword,
                        })
                    })
                    const response = await data.json()
                    if (data.status === 200) {
                        cookies.set("token", response.token, {maxAge: 86400, sameSite: "strict", path:"/"})
                    }
                    else {
                        this.createRegisterError(data.status)
                    }
                }
                catch {
                    this.createRegisterError(500)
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
                this.activateRegisterSubmitButton(emailRegex)
            },
            createRegisterOK() {
                const formError = h(FormError, {message: 'Usuario registrado con éxito'})
                render(formError, this.$el)
            },
            createRegisterError(statusCode) {
                let message = "Error desconocido. Por favor vuelva a intentarlo más tarde"
                switch(statusCode) {
                    case 409:
                        message = "Usuario con username/correo ya existentes"
                        break;
                    case 400:
                        message = "Los datos introducidos en el formulario no son válidos"
                        break;
                    case 403:
                        message = "Usuario registrado con éxito. Por favor inicie sesión con su nuevo usuario"
                        break;
                }
                const formError = h(FormError, {message: message})
                render(formError, this.$el)
            },
            createFormError(message, location) {
                this.deactivateRegisterSubmitButton()
                const formError = h(FormError, {message: message})
                render(formError, location)
            },
            removeFormError() {
                const formError = document.querySelectorAll("#formError")
                formError.forEach((error) => {
                    error.remove()
                })
            },
            activateRegisterSubmitButton(emailRegex) {
                if (this.$refs.registerFormEmail.value.toLowerCase().match(emailRegex) && this.$refs.registerFormPassword.value !== "" && this.$refs.registerFormUsername !== "") {
                    this.$refs.registerSubmitButton.removeAttribute("disabled")
                }
            },
            deactivateRegisterSubmitButton() {
                this.$refs.registerSubmitButton.setAttribute("disabled", true)
            }
        }
    }
</script>
