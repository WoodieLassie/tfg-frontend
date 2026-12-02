<template>
    <section v-if="user" class="user__profile">
        <article class="user__info">
            <h1>Perfil</h1> 
            <h4>Username:</h4>
            <p>{{ user.username }}</p>
            <img v-if=userImage :src="userImage">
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
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    const cookies = useCookies(["token"])
    export default {
        data() {
            return {
                user: null,
                userFavourites: null,
                userImage: null
            }
        },
        props: {
            id: {type: String, required: true}
        },
        async created() {
            this.getUserProfileData()
            this.getUserProfileImageData()
            this.getUserFavouriteData()
        },
        methods: {
            async getUserProfileData() {
                const data = await fetch(`http://localhost:8080/api/users/profile/${this.$props.id}`, {
                method: 'get',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + cookies.get("token")
                }})
                const response = await data.json()
                this.user = response
            },
            async getUserProfileImageData() {
                const data = await fetch(`http://localhost:8080/api/users/image/${this.$props.id}`, {
                method: 'get',
                headers: {
                    'Authorization': 'Bearer ' + cookies.get("token")
                }})
                const response = await data.blob()
                this.userImage = URL.createObjectURL(response);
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
            }
        }
    }
</script>