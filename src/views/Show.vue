<template>
    <section v-if="show">
        <section class="show__information">
            <article class="show__header">
                <h1>
                {{ show.name }}
                </h1>
                <!-- <img v-if="show.imageUrl" :src="show.imageUrl" :alt="show.name"> -->
            </article>
            <article class="show__body">
                <p>{{ show.description }}</p>
                <p>{{ averageRating }}</p>
                <select @change="sendRating" v-if ="user" :key = "user" v-model="selectedRating">
                    <option value="" selected disabled>-</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                </select>
                <button @click="saveshow" v-if="!isSaved && user">Guardar show</button>
                <button @click="removeshow" v-if="isSaved && user">Borrar show</button>
            </article>
        </section>
        <section class="show__seasons">
            <article v-for = "season in show.seasons" class="show__season" :key="season.id">
                <div class="show__season__info">
                    <router-link :to="{name: 'seasons', params: {id: season.id}}">Temporada {{ season.seasonNum }}</router-link>
                </div>
            </article>
        </section>
        <section class="show__commentbox__container" v-if="user" :key = "user">
            <h2>Escribe tu comentario</h2>
            <form @submit.prevent="sendComment">
                <textarea v-model="commentBox" id="commentBox" class="show__commentbox"></textarea>
                <button @submit="sendComment" class="show__commentbox__button">Enviar comentario</button>
            </form>
        </section>
        <section v-if="comments" class="show__comments">
            <h3 >Comentarios</h3>
            <article v-for="comment in comments" class="show__comment" :key="comment.id">
                <div class="show__comment__info">
                    <p>{{ comment.email }}</p>
                </div>
                <div class="show__comment__body">
                    <p>{{ comment.text }}</p>
                </div>
            </article>
        </section>
    </section>
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    import { useAuthStore } from '@/store/authStore';
    const cookies = useCookies(["token"])
    export default {
        data() {
            return {
                show: null,
                comments: null,
                user: useAuthStore(),
                isSaved: false,
                favouriteId: null,
                commentBox: "",
                selectedRating: null,
                averageRating: null,
                token: cookies.get("token")
            }
        },
        props: {
            id: {type: String, required: true}
        },
        async created() {
            const showData = await fetch(`http://localhost:8080/api/shows/${this.$props.id}`)
            const showResponse = await showData.json()
            this.show = showResponse
        },
        async mounted() {
            await this.updateComments()
            await this.checkIfSaved()
            await this.checkRating()
        },
        methods: {
            async sendComment() {
                await fetch('http://localhost:8080/api/comments', {
                    method: "post",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        text: this.commentBox,
                        showId: this.$props.id,
                    })
                })
                this.updateComments()
            },
            async updateComments() {
                const commentData = await fetch(`http://localhost:8080/api/comments/${this.$props.id}`)
                const commentResponse = await commentData.json()
                this.comments = commentResponse
            },
            async saveshow() {
                await fetch('http://localhost:8080/api/favourites', {
                    method: "post",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        showId: this.$props.id,
                    })
                })
                this.checkIfSaved()
            },
            async removeshow() {
                await fetch(`http://localhost:8080/api/favourites/${this.favouriteId}`, {
                method: 'delete',
                headers: {
                    'Authorization': 'Bearer ' + cookies.get("token")
                }})
                this.isSaved = false
            },
            // async checkUser() {
            //     if (this.token) {
            //         const userData = await fetch("http://localhost:8080/api/users", {
            //         method: 'get',
            //         headers: {
            //             'Authorization': 'Bearer ' + cookies.get("token")
            //         }})
            //         const userResponse = await userData.json()
            //         if (userResponse.message) {
            //             cookies.remove("token", {path:"/"})
            //         }
            //         else {
            //             this.user = userResponse
            //         }
            //     }
            //     else {
            //         this.user = null
            //     }
            // },
            async checkIfSaved() {
                if (this.user) {
                    const savedData = await fetch(`http://localhost:8080/api/favourites/${this.user.userId}/${this.$props.id}`, {
                    method: 'get',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    })
                    const savedResponse = await savedData.json()
                    if (savedResponse.show.id == this.$props.id) {
                        this.isSaved = true
                        this.favouriteId = savedResponse.id
                    }
                    else {
                        this.isSaved = false
                    }
                }
            },
            async sendRating() {
                await fetch(`http://localhost:8080/api/reviews`, {
                    method: "post",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        rating: this.selectedRating,
                        showId: this.$props.id
                    })
                }
            )
                this.checkRating()
            },
            async checkRating() {
                const data = await fetch(`http://localhost:8080/api/reviews/show/${this.$props.id}`, {
                    method: "get",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                    }
                })
                const response = await data.json()
                this.averageRating = response.averageRating
            }
        }
    }
</script>