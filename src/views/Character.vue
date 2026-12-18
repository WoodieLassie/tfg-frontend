<template>
    <section>
        <button @click="this.$router.go(-1)">Volver</button>
    </section>
    <section v-if="character">
        <section class="character__information">
            <article class="character__header">
                <h1>
                {{ character.name }}
                </h1>
                <!-- <img v-if="show.images" :src="show.images[0].url" :alt="show.name"> -->
            </article>
            <article class="character__body">
                <p>Género: {{ character.gender }}</p>
                <p>Nacionalidad: {{ character.nationality }}</p>
                <p>Edad: {{ character.age }}</p>
                <p>{{ character.description }}</p>
            </article>
        </section>
        <section v-if="user.userRole == 'ADMIN'">
            <article>
                <router-link :to="{name: 'adminEditor', params: {objectType: 'character', id: this.$props.id}}">Editar personaje</router-link>
            </article>
        </section>
        <section class="character_actors">
            <h2>Actores que lo interpretan</h2>
            <article v-for = "actor in character.actors" class="character_actors" :key="actor.id">
                <div class="character__actor__info">
                    <router-link :to="{name: 'actors', params: {id: actor.id}}"> {{ actor.name }}</router-link>
                </div>
            </article>
        </section>
    </section>
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    import { useCacheStore } from '@/store/cacheStore';
import { useAuthStore } from '@/store/authStore';
    const cookies = useCookies(["token"])
    const cacheStore = useCacheStore()
    export default {
        data() {
            return {
                character: null,
                user: useAuthStore(),
                token: cookies.get("token")
            }
        },
        props: {
            id: {type: String, required: true}
        },
        async created() {
            const characterData = await fetch(`http://localhost:8080/api/characters/${this.$props.id}`)
            const characterResponse = await characterData.json()
            this.character = characterResponse
            cacheStore.cachedElement.character = this.character
        },
    }
</script>