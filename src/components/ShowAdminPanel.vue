<template>
    <section v-if="this.userRole == 'ADMIN'"  class="form__container">
        <h1 v-if="this.$props.id">Editando show con ID: {{ this.$props.id }}</h1>
        <h1 v-else>Creando nuevo show</h1>
        <router-link v-if="this.$props.id" :to="{name: 'shows', params: {id: this.$props.id}}">Volver al show</router-link>
        <form @submit="onSubmit"  class="form">
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="showName" class="form__label">Nombre del show</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="showName" id="showName" name="nombre del show" ref="showName" class="form__input" @blur="validateField(this.$refs.showName)">
                    <div>
                        <span v-if="error.showName">{{ error.showName }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="showDescription" class="form__label">Descripción del show</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="showDescription" id="showDescription" name="descripcion del show" ref="showDescription" class="form__input" @blur="validateField(this.$refs.showDescription)">
                    <div>
                        <span v-if="error.showDescription">{{ error.showDescription }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <button v-if="this.$props.id" @submit="updateShow" class="form__button" ref="updateShow">Actualizar show</button>
                <button v-else @submit="createShow" class="form__button" ref="createShow">Crear show</button>
                <div>
                    <span v-if="error.submit">{{ error.submit }}</span>
                </div>
            </fieldset>
        </form>
    </section>
</template>

<script>
import { useCookies } from '@vueuse/integrations/useCookies';
import { useAuthStore } from '@/store/authStore';
import { useCacheStore } from '@/store/cacheStore';
const cacheStore = useCacheStore()
const cookies = useCookies(["token"])
const authStore = useAuthStore()
export default {
    data() {
        return {
            showName: null,
            showDescription: null,
            error: {},
            userRole: authStore.userRole
        }
    },
    props: {
        id: {type: String, required: false}
    },
    created() {
        if (this.$props.id && cacheStore.cachedElement.show) {
            this.showName = cacheStore.cachedElement.show.name
            this.showDescription = cacheStore.cachedElement.show.description
        }
    },
    methods: {
        onSubmit(e) {
            if (this.$props.id) {
                e.preventDefault()
                this.updateShow()
            }
            else {
                e.preventDefault()
                this.createShow()
            }
        },
        validateField(field) {
            const regex = /^[A-Za-z0-9 ñÑ-]+$/i
            if (field.value === "") {
                this.createFormError(`Error, el campo "${field.name}" debe tener un valor`, field)
                return
            }
            else if (!field.value.toLowerCase().match(regex)) {
                this.createFormError(`Error, el campo "${field.name}" contiene caracteres inválidos`, field)
                return
            }
            this.removeFormError(field)
        },
        createFormError(message, location) {
            if (location.id == "showName") {
                this.error.showName = message
            }
            if (location.id == "showDescription") {
                this.error.showDescription = message
            }
        },
        removeFormError(location) {
            if (location.id == "showName") {
                this.error.showName = null
            }
            else if (location.id == "showDescription") {
                this.error.showDescription = null
            }
            else {
                this.error.submit = null
            }
        },
        async createShow() {
            try {
                        const data = await fetch('http://localhost:8080/api/shows', {
                        method: "post",
                        headers: {
                            'Accept': '*/*',
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + cookies.get("token")
                        },
                        body: JSON.stringify({
                            name: this.showName,
                            description: this.showDescription,
                        })
                    })
                    const response = await data.json()
                    if (data.status === 201) {
                        const newShowId = response.id
                        this.$router.push(`/shows/${newShowId}`)
                    }
                    else {
                        this.createSubmitError(data.status)
                    }
                }
                catch {
                    this.createSubmitError(500)
                }
        },
        async updateShow() {
            try {
                const data = await fetch(`http://localhost:8080/api/shows/${this.$props.id}`, {
                    method: "PATCH",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        name: this.showName,
                        description: this.showDescription,
                    })
                })
                if (data.status === 204) {
                    console.log("test")
                    this.$router.push(`/shows/${this.$props.id}`)
                }
            }
            catch {
                this.createSubmitError(500)
            }
        },
        createSubmitError() {
            console.log("wip")
        }
    }
}
</script>