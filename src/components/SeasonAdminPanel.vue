<template>
    <section v-if="this.userRole == 'ADMIN'"  class="form__container">
        <h1 v-if="this.$props.id">Editando temporada con ID: {{ this.$props.id }}</h1>
        <h1 v-else>Creando nueva temporada</h1>
        <router-link v-if="this.$props.id" :to="{name: 'seasons', params: {id: this.$props.id}}">Volver a la temporada</router-link>
        <form @submit="onSubmit"  class="form">
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="seasonNum" class="form__label">Número de temporada</label>
                </div>
                <div class="form__column__big">
                    <input type="number" v-model.trim="seasonNum" id="seasonNum" name="numero de temporada" ref="seasonNum" class="form__input" @blur="validateField(this.$refs.seasonNum)">
                    <div>
                        <span v-if="error.seasonNum">{{ error.seasonNum }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="seasonDescription" class="form__label">Descripción de la temporada</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="seasonDescription" id="seasonDescription" name="descripcion de la temporada" ref="seasonDescription" class="form__input" @blur="validateField(this.$refs.seasonDescription)">
                    <div>
                        <span v-if="error.seasonDescription">{{ error.seasonDescription }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <button v-if="this.$props.id" @submit="updateSeason" class="form__button" ref="updateSeason">Actualizar temporada</button>
                <button v-else @submit="createSeason" class="form__button" ref="createSeason">Crear temporada</button>
                <div>
                    <span v-if="error.submit">{{ error.submit }}</span>
                </div>
            </fieldset>
        </form>
    </section>
</template>

<script>
import { useCacheStore } from '@/store/cacheStore';
import { useCookies } from '@vueuse/integrations/useCookies';
import { useAuthStore } from '@/store/authStore';
const cacheStore = useCacheStore()
const cookies = useCookies(["token"])
const authStore = useAuthStore()
export default {
    data() {
        return {
            seasonNum: null,
            seasonDescription: null,
            error: {},
            userRole: authStore.userRole
        }
    },
    created() {
        if (this.$props.id && cacheStore.cachedElement.season) {
            this.seasonNum = cacheStore.cachedElement.season.seasonNum
            this.seasonDescription = cacheStore.cachedElement.season.description
        }
    },
    props: {
        id: {type: String, required: false},
        showId: {type: String, required: true}
    },
    methods: {
        onSubmit(e) {
            if (this.$props.id) {
                e.preventDefault()
                this.updateSeason()
            }
            else {
                e.preventDefault()
                this.createSeason()
            }
        },
        validateField(field) {
            const textRegex = /^[A-Za-z0-9 ñÑ-]+$/i
            if (field.value === "") {
                this.createFormError(`Error, el campo "${field.name}" debe tener un valor`, field)
                return
            }
            if (field.name === "numero de temporada" && field.value === "") {
                this.createFormError(`Error, el campo "${field.name}" solo puede contener valores numéricos`, field)
                return
            }
            else if (!field.value.toLowerCase().match(textRegex)) {
                this.createFormError(`Error, el campo "${field.name}" contiene caracteres inválidos`, field)
                return
            }
            this.removeFormError(field)
        },
        createFormError(message, location) {
            if (location.id == "seasonNum") {
                this.error.seasonNum = message
            }
            if (location.id == "seasonDescription") {
                this.error.seasonDescription = message
            }
        },
        removeFormError(location) {
            if (location.id == "seasonNum") {
                this.error.seasonNum = null
            }
            else if (location.id == "seasonDescription") {
                this.error.seasonDescription = null
            }
            else {
                this.error.submit = null
            }
        },
        async createSeason() {
            try {
                const data = await fetch('http://localhost:8080/api/seasons', {
                    method: "post",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        seasonNum: this.seasonNum,
                        description: this.seasonDescription,
                        showId: this.$props.showId
                    })
                })
                const response = await data.json()
                if (data.status === 201) {
                    const newSeasonId = response.id
                    this.$router.push(`/season/${newSeasonId}`)
                }
                else {
                    this.createSubmitError(data.status)
                }
            }
            catch {
                this.createSubmitError(500)
            }
        },
        async updateSeason() {
            try {
                const data = await fetch(`http://localhost:8080/api/seasons/${this.$props.id}`, {
                    method: "PATCH",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        seasonNum: this.seasonNum,
                        description: this.seasonDescription,
                        showId: this.$props.showId
                    })
                })
                if (data.status === 204) {
                    this.$router.push(`/season/${this.$props.id}`)
                }
                else {
                    this.createSubmitError(data.status)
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