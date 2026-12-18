<template>
    <section v-if="shows" :key="shows" class="show__card__container">
        <h1>Resultados</h1>
        <router-link :to="{name: 'adminEditor', params: {objectType: 'show'}}">Crear show</router-link>
        <article class="show__card" v-for="show in shows.content" :key="show.id">
            <router-link :to="{name: 'shows', params: {id: show.id}, props: {name: show.name, description: show.description}}">
                <!-- <img v-if="show.images" :src="show.images[0].url" :alt="show.name"> -->
                <div class="show__card__content">
                    <h2>
                        {{ show.name }}
                    </h2>
                    <p>{{ show.description }}</p>
                </div>
            </router-link>
            <router-link @click="addShowToCache(show)" :to="{name: 'recommend', params: {id: show.id}}">Recomendar show</router-link>
        </article>
    </section>
    <section v-else-if="shows === false">
        <h2>No hay resultados</h2>
    </section>
    <section v-else-if="error">
        <h2>Error de búsqueda. Por favor, usa el formulario para realizar búsquedas</h2>
    </section>
</template>

<script>
import { useCacheStore } from '@/store/cacheStore';
const cacheStore = useCacheStore()
export default {
    props: {
        query: {type: String, required: false},
    },
    data() {
        return {
            shows: null,
            error: false,
        }
    },
    watch: {
        $route () {
            this.searchshows()
        }
    },
    async created() {
        await this.searchshows()
    },
    methods: {
        async searchshows() {
            try {
                const data = await fetch(`http://localhost:8080/api/shows?name=${this.$props.query}`)
                const results = await data.json()
                if (results) {
                    this.shows = results
                    return
                }
                this.shows = false
            }
            catch {
                this.error = true
            }
        },
        addShowToCache(show) {
            cacheStore.cachedElement.show = show
        }
    }
}

</script>