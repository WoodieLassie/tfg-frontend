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
    const cookies = useCookies(["token"])
    export default {
        data() {
            return {
                character: null,
                user: null,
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
        },
    }
</script>