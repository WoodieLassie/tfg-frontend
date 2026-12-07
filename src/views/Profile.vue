<template>
    <section v-if="user" class="user__profile">
        <article class="user__info">
            <h1>Perfil</h1> 
            <img v-if=user.imageUrl :src="user.imageUrl">
            <h4>Username:</h4>
            <p>{{ user.username }}</p>
            <h4>Bio:</h4>
            <p>{{user.biography}}</p>
        </article>
    </section>
    <section v-if="userFavourites" class="user__favourites">
        <article class="user__favourite" v-for = "userFavourite in userFavourites.content" :key="userFavourite.id">
            <h2>Lista de favoritos</h2>
            <router-link :to="{name: 'shows', params: {id: userFavourite.show.id}}">
            <div>
                <h2>{{ userFavourite.show.name }}</h2>
                <p>{{ userFavourite.show.description }}</p>
            </div>
            </router-link>
        </article>
    </section>
    <section v-if="friendshipStatus != null">
        <article class="user__friendship">
            <!--TODO: Functions para las funcionalidades de cada boton-->
            <button v-if="friendshipStatus == 'none'">Agregar usuario</button>
            <button v-if="friendshipStatus == 'friend'">Eliminar amigo</button>
            <div v-if="friendshipStatus == 'receiver'">
                <button>Aceptar solicitud</button>
                <button>Rechazar solicitud</button>
            </div>
            <button v-if="friendshipStatus == 'sender'">Borrar solicitud</button>
        </article>
    </section>
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    import { useAuthStore } from '@/store/authStore';
    const cookies = useCookies(["token"])
    const authStore = useAuthStore()
    export default {
        data() {
            return {
                user: null,
                userFavourites: null,
                friendshipStatus: null
            }
        },
        props: {
            id: {type: String, required: true}
        },
        watch: {
            $route () {
                this.getUserProfileData()
                this.getUserFavouriteData()
                this.getFriendShipStatus()
            }
        },
        async created() {
            this.getUserProfileData()
            this.getUserFavouriteData()
            this.getFriendShipStatus()
        },
        methods: {
            async getUserProfileData() {
                const data = await fetch(`http://localhost:8080/api/users/profile/${this.$props.id}`, {
                method: 'get',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                }})
                const response = await data.json()
                this.user = response
            },
            async getUserFavouriteData() {
                const data = await fetch (`http://localhost:8080/api/favourites/${this.$props.id}`, {
                method: 'get',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + cookies.get("token")
                }})
                const response = await data.json()
                this.userFavourites = response
            },
            async getFriendShipStatus() {
                if (this.$props.id == authStore.userId) {
                    this.friendshipStatus = null
                }
                else {
                    const data = await fetch (`http://localhost:8080/api/friends/status/${this.$props.id}`, {
                    method: 'get',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                    const response = await data.json()
                    this.friendshipStatus = response.friendshipStatus
                }
            }
        }
    }
</script>