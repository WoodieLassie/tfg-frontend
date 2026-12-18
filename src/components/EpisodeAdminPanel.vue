<template>
    <section v-if="this.userRole == 'ADMIN'"  class="form__container">
        <h1 v-if="this.$props.id">Editando temporada con ID: {{ this.$props.id }}</h1>
        <h1 v-else>Creando nuevo episodio</h1>
        <section>
            <button @click="this.$router.go(-1)">Volver</button>
        </section>
        <form @submit="onSubmit"  class="form">
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="episodeNum" class="form__label">Número de episodio</label>
                </div>
                <div class="form__column__big">
                    <input type="number" v-model.trim="episodeNum" id="episodeNum" name="numero de episodio" ref="episodeNum" class="form__input" @blur="validateField(this.$refs.episodeNum)">
                    <div>
                        <span v-if="error.episodeNum">{{ error.episodeNum }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="episodeTitle" class="form__label">Título del episodio</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="episodeTitle" id="episodeTitle" name="titulo de episodio" ref="episodeTitle" class="form__input" @blur="validateField(this.$refs.episodeTitle)">
                    <div>
                        <span v-if="error.episodeTitle">{{ error.episodeTitle }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="episodeSummary" class="form__label">Resumen del episodio</label>
                </div>
                <div class="form__column__big">
                    <input type="text" v-model.trim="episodeSummary" id="episodeSummary" name="resumen de episodio" ref="episodeSummary" class="form__input" @blur="validateField(this.$refs.episodeSummary)">
                    <div>
                        <span v-if="error.episodeSummary">{{ error.episodeSummary }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <div class="form__column__small">
                    <label for="episodeCharacters" class="form__label">Personajes del episodio</label>
                </div>
                <div class="form__column__big">
                    <select @change="addCharacterToEpisode" v-model="selectedCharacter" name="personajes del episodio" id="episodeCharacters" ref="episodeCharacters">
                        <option value="" selected="selected" disabled></option>
                        <option v-for="character in allCharacters" :key="character" :value="{characterName: character.name, characterId: character.id}">{{ character.name }}</option>
                    </select>
                    <div v-for="episodeCharacter in episodeCharacters" :key="episodeCharacter">
                        <span>
                            <p>{{ episodeCharacter.characterName }}</p>
                            <button type="button" @click="removeCharacterFromEpisode(episodeCharacter)">X</button>
                        </span>
                    </div>
                    <div>
                        <span v-if="error.episodeCharacters">{{ error.episodeCharacters }}</span>
                    </div>
                </div>
            </fieldset>
            <fieldset class="form__row">
                <button v-if="this.$props.id" @submit="updateEpisode" class="form__button" ref="updateEpisode">Actualizar episodio</button>
                <button v-else @submit="createEpisode" class="form__button" ref="createEpisode">Crear episodio</button>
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
            episodeNum: null,
            episodeTitle: null,
            episodeSummary: null,
            selectedCharacter: null,
            episodeCharacters: [],
            allCharacters: [],
            error: {}
        }
    },
    props: {
        id: {type: String, required: false},
        seasonId: {type: String, required: true}
    },
    async created() {
        if (this.$props.id && cacheStore.cachedElement.episode) {
            this.episodeNum = cacheStore.cachedElement.episode.episodeNum
            this.episodeSummary = cacheStore.cachedElement.episode.summary
            this.episodeTitle = cacheStore.cachedElement.episode.title
            for (let count = 0; count < cacheStore.cachedElement.episode.characters.length; count++) {
                this.episodeCharacters.push({characterName: cacheStore.cachedElement.episode.characters[count].name, characterId: cacheStore.cachedElement.episode.characters[count].id})
            }
        }
        await this.getAllCharacters()
    },
    methods: {
        onSubmit(e) {
            if (this.$props.id) {
                e.preventDefault()
                this.updateEpisode()
            }
            else {
                e.preventDefault()
                this.createEpisode()
            }
        },
        async getAllCharacters() {
            const characterData = await fetch(`http://localhost:8080/api/characters`)
            const characterResponse = await characterData.json()
            this.allCharacters = characterResponse.content
        },
        async updateEpisode() {
            try {
                const characterIds = []
                for (let count = 0; count < this.episodeCharacters.length; count++ ) {
                    characterIds.push(this.episodeCharacters[count].characterId)
                }
                const data = await fetch(`http://localhost:8080/api/episodes/${this.$props.id}`, {
                    method: "PATCH",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        episodeNum: this.episodeNum,
                        title: this.episodeTitle,
                        summary: this.episodeSummary,
                        seasonId: this.$props.seasonId,
                        characterIds: characterIds
                    })
                })
                if (data.status === 204) {
                    this.$router.push(`/episode/${this.$props.id}`)
                }
                else {
                    this.createSubmitError(data.status)
                }
            }
            catch {
                this.createSubmitError(500)
            }
        },
        async createEpisode() {
            try {
                const characterIds = []
                for (let count = 0; count < this.episodeCharacters.length; count++ ) {
                    characterIds.push(this.episodeCharacters[count].characterId)
                }
                const data = await fetch('http://localhost:8080/api/episodes', {
                    method: "post",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        episodeNum: this.episodeNum,
                        title: this.episodeTitle,
                        summary: this.episodeSummary,
                        seasonId: this.$props.seasonId,
                        characterIds: characterIds
                    })
                })
                const response = await data.json()
                if (data.status === 201) {
                    const newEpisodeId = response.id
                    this.$router.push(`/episode/${newEpisodeId}`)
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
                case "episodeNum":
                    this.error.episodeNum = message
                    break;
                case "episodeTitle":
                    this.error.episodeTitle = message
                    break;
                case "episodeSummary":
                    this.error.episodeSummary = message
                    break;
            }
        },
        removeFormError(location) {
            switch(location.id) {
                case "episodeNum":
                    this.error.episodeNum = null
                    break;
                case "episodeTitle":
                    this.error.episodeTitle = null
                    break;
                case "episodeSummary":
                    this.error.episodeSummary = null
                    break;
            }
        },
        addCharacterToEpisode() {
            if (this.episodeCharacters.some(object => object.characterId === this.selectedCharacter.characterId)) {
                return
            }
            this.episodeCharacters.push(this.selectedCharacter)
            this.selectedCharacter = ""
        },
        removeCharacterFromEpisode(character) {
            const index = this.episodeCharacters.indexOf(character)
            this.episodeCharacters.splice(index, 1)
        },
        createSubmitError(statusCode) {
            console.log("wip")
        }
    }
}

</script>