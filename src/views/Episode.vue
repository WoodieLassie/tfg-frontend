<template>
    <section v-if="episode">
        <section class="episode__information">
            <article class="episode__header">
                <section>
                    <button @click="this.$router.go(-1)">Volver</button>
                </section>
                <h1>
                {{ episode.title }}
                </h1>
                <h3>
                    Episodio número {{ episode.episodeNum }}
                </h3>
                <!-- <img v-if="show.images" :src="show.images[0].url" :alt="show.name"> -->
            </article>
            <article class="episode__body">
                <p>{{ episode.description }}</p>
            </article>
        </section>
        <section v-if="user.userRole == 'ADMIN'">
            <article>
                <router-link :to="{name: 'adminEditor', params: {objectType: 'episode', id: this.$props.id}}">Editar episodio</router-link>
            </article>
        </section>
        <section class="episode__characters">
            <h2>Personajes que aparecen</h2>
            <article v-for = "character in episode.characters" class="episode__character" :key="character.id">
                <div class="episode__character__info">
                    <router-link :to="{name: 'characters', params: {id: character.id}}"> {{ character.name }}</router-link>
                </div>
            </article>
        </section>
    </section>
</template>

<script>
import { useAuthStore } from '@/store/authStore';
import {useCookies} from '@vueuse/integrations/useCookies'
import { useCacheStore } from '@/store/cacheStore';
const cacheStore = useCacheStore()
const cookies = useCookies(["token"])
    export default {
        data() {
            return {
                episode: null,
                user: useAuthStore(),
                token: cookies.get("token")
            }
        },
        props: {
            id: {type: String, required: true}
        },
        async created() {
            const episodeData = await fetch(`http://localhost:8080/api/episodes/${this.$props.id}`)
            const episodeResponse = await episodeData.json()
            this.episode = episodeResponse
            cacheStore.cachedElement.episode = this.episode
        },
    }
</script>