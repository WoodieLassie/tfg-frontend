<template>
    <section v-if="user" class="user__profile">
        <article class="user__info">
            <h1>Perfil</h1> 
            <img v-if=user.imageUrl :src="user.imageUrl">
            <img v-else :src="'/user_placeholder.jpg'" width="100" height="100">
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
    <section v-if="friendshipStatus != null" ref="friendshipSection" id="friendshipSection">
        <article class="user__friendship">
            <!--TODO: Functions para las funcionalidades de cada boton-->
            <button v-if="friendshipStatus == 'none'" @click="sendFriendRequest()">Agregar usuario</button>
            <button v-if="friendshipStatus == 'friend'" @click="removeFriend()">Eliminar amigo</button>
            <div v-if="friendshipStatus == 'receiver'">
                <button @click="acceptFriendRequest()">Aceptar solicitud</button>
                <button @click="removeFriend()">Rechazar solicitud</button>
            </div>
            <button @click="removeFriend()" v-if="friendshipStatus == 'sender'">Borrar solicitud</button>
            <div>
                <span v-if="error.friendshipSection">{{ error.friendshipSection }}</span>
            </div>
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
                friendshipStatus: null,
                friendshipId: null,
                error: {}
            }
        },
        props: {
            id: {type: String, required: true}
        },
        watch: {
            $route () {
                this.getUserProfileData()
                this.getUserFavouriteData()
                this.getfriendshipData()
            }
        },
        async created() {
            this.getUserProfileData()
            this.getUserFavouriteData()
            this.getfriendshipData()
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
                if (authStore.userId == null) {
                    return
                }
                const data = await fetch (`http://localhost:8080/api/favourites/${this.$props.id}`, {
                    method: 'get',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                    if (data.status === 200) {
                        const response = await data.json()
                        this.userFavourites = response
                    }
            },
            async getfriendshipData() {
                if (authStore.userId == null) {
                    return
                }
                else if (this.$props.id == authStore.userId) {
                    this.friendshipStatus = null
                    this.friendshipId = null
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
                    this.friendshipId = response.friendshipId
                }
            },
            async sendFriendRequest() {
                const data = await fetch (`http://localhost:8080/api/friends`, {
                    method: 'post',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        userReceiverId: this.$props.id
                    })
                })
                this.updateButtonsOrCreateErrorMessage(data.status)
            },
            async acceptFriendRequest() {
                const data = await fetch (`http://localhost:8080/api/friends/${this.friendshipId}`, {
                    method: 'patch',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                this.updateButtonsOrCreateErrorMessage(data.status)    
            },
            async removeFriend() {
                const data = await fetch (`http://localhost:8080/api/friends/${this.friendshipId}`, {
                    method: 'delete',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                this.updateButtonsOrCreateErrorMessage(data.status)     
            },
            createFormError(message, location) {
                if (location.id == "friendshipSection") {
                    this.error.friendshipSection = message
                }
            },
            removeFormError(location) {
                if (location.id == "friendshipSection") {
                    this.error.friendshipSection = null
                }
            },
            updateButtonsOrCreateErrorMessage(statusCode) {
                this.removeFormError(this.$refs.friendshipSection)
                if (statusCode === 401) {
                        this.createFormError("Error. Por favor, vuelva a iniciar sesión", this.$refs.friendshipSection)
                    }
                    else if (statusCode === 403) {
                        this.createFormError("Error. Operación no permitida", this.$refs.friendshipSection)
                    }
                    else if (statusCode != 204) {
                        this.createFormError("Error desconocido. Por favor, vuelva a iniciar sesión", this.$refs.friendshipSection)
                    }
                    else {
                        this.getfriendshipData()
                    }
            }
    }}
</script>