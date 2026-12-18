<template>
    <section v-if="this.userRole == 'ADMIN'"  class="form__container">
        <h1 v-if="this.$props.id">Editando personaje con ID: {{ this.$props.id }}</h1>
        <h1 v-else>Creando nuevo personaje</h1>
        <section>
            <button @click="this.$router.go(-1)">Volver</button>
        </section>
        <form @submit="onSubmit"  class="form">
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="characterName" class="form__label">Nombre del personaje</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="characterName" id="characterName" name="nombre del personaje" ref="characterName" class="form__input" @blur="validateField(this.$refs.characterName)">
                    <div>
                        <span v-if="error.characterName">{{ error.characterName }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="characterDescription" class="form__label">Descripción del personaje</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="characterDescription" id="characterDescription" name="descripción del personaje" ref="characterDescription" class="form__input" @blur="validateField(this.$refs.characterDescription)">
                    <div>
                        <span v-if="error.characterDescription">{{ error.characterDescription }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="characterGender" class="form__label">Género del personaje</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="characterGender" id="characterGender" name="género del personaje" ref="characterGender" class="form__input" @blur="validateField(this.$refs.characterGender)">
                    <div>
                        <span v-if="error.characterGender">{{ error.characterGender }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="characterNationality" class="form__label">Nacionalidad del personaje</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="characterNationality" id="characterNationality" name="nacionalidad del personaje" ref="characterNationality" class="form__input" @blur="validateField(this.$refs.characterNationality)">
                    <div>
                        <span v-if="error.characterNationality">{{ error.characterNationality }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="characterAge" class="form__label">Edad del personaje</label>
                </div>
                <div class="form__column__big">
                    <input type="number" v-model.trim="characterAge" id="characterAge" name="edad del personaje" ref="characterAge" class="form__input" @blur="validateField(this.$refs.characterAge)">
                    <div>
                        <span v-if="error.characterAge">{{ error.characterAge }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <button v-if="this.$props.id" @submit="updateCharacter" class="form__button" ref="updateCharacter">Actualizar personaje</button>
                <button v-else @submit="createCharacter" class="form__button" ref="createCharacter">Crear personaje</button>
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
            userRole: authStore.userRole,
            characterName: null,
            characterDescription: null,
            characterGender: null,
            characterNationality: null,
            characterAge: null,
            error: {}
        }
    },
    created() {
        if (this.$props.id && cacheStore.cachedElement.character) {
            this.characterName = cacheStore.cachedElement.character.name
            this.characterDescription = cacheStore.cachedElement.character.description
            this.characterGender = cacheStore.cachedElement.character.gender
            this.characterNationality = cacheStore.cachedElement.character.nationality
            this.characterAge = cacheStore.cachedElement.character.age
        }
    },
    props: {
        id: {type: String, required: false}
    },
    methods: {
        onSubmit(e) {
            if (this.$props.id) {
                e.preventDefault()
                this.updateCharacter()
            }
            else {
                e.preventDefault()
                this.createCharacter()
            }
        },
        async updateCharacter() {
            try {
                const data = await fetch(`http://localhost:8080/api/characters/${this.$props.id}`, {
                    method: "PATCH",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        name: this.characterName,
                        description: this.characterDescription,
                        gender: this.characterGender,
                        nationality: this.characterNationality,
                        age: this.characterAge,
                    })
                })
                if (data.status === 204) {
                    this.$router.push(`/character/${this.$props.id}`)
                }
                else {
                    this.createSubmitError(data.status)
                }
            }
            catch {
                this.createSubmitError(500)
            }
        },
        async createCharacter() {
            try {
                const data = await fetch('http://localhost:8080/api/characters', {
                    method: "post",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        name: this.characterName,
                        description: this.characterDescription,
                        gender: this.characterGender,
                        nationality: this.characterNationality,
                        age: this.characterAge,
                    })
                })
                const response = await data.json()
                if (data.status === 201) {
                    const newCharacterId = response.id
                    this.$router.push(`/character/${newCharacterId}`)
                }
                else {
                    this.createSubmitError(data.status)
                }
            }
            catch {
                this.createSubmitError(500)
            }
        },
        validateField(field) {
            const textRegex = /^[A-Za-z0-9 ñÑ-]+$/i
            if (field.type === "text" && field.value === "") {
                console.log(field.name)
                this.createFormError(`Error, el campo "${field.name}" debe tener un valor`, field)
                return
            }
            if (field.type === "number" && field.value === "") {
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
            switch(location.id) {
                case "characterName":
                    this.error.characterName = message
                    break;
                case "characterDescription":
                    this.error.characterDescription = message
                    break;
                case "characterGender":
                    this.error.characterGender = message
                    break;
                case "characterNationality":
                    this.error.characterNationality = message
                    break;
                case "characterAge":
                    this.error.characterAge = message
                    break;
            }
        },
        removeFormError(location) {
            switch(location.id) {
                case "characterName":
                    this.error.characterName = null
                    break;
                case "characterDescription":
                    this.error.characterDescription = null
                    break;
                case "characterGender":
                    this.error.characterGender = null
                    break;
                case "characterNationality":
                    this.error.characterNationality = null
                    break;
                case "characterAge":
                    this.error.characterAge = null
                    break;
            }
        },
        createSubmitError(statusCode) {
            console.log("wip")
        }
    }
}

</script>