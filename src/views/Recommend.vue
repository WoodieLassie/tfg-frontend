<template>
    <section>
        <button @click="this.$router.go(-1)">Volver</button>
    </section>
    <section v-if="this.notRecommendedToUsers.length > 0">
        <h2 v-if="showName">Show "{{ this.showName }}" todavía no recomendado a:</h2>
        <h2 v-else>Show todavía no recomendado a:</h2>
        <article v-for="notRecommendedToUser in this.notRecommendedToUsers" :key="notRecommendedToUser">
            <img v-if="notRecommendedToUser.userImageUrl != undefined" :src="notRecommendedToUser.userImageUrl">
            <img v-else :src="'/user_placeholder.jpg'" width="100" height="100">
            <router-link :to="{name: 'profile', params: {id: notRecommendedToUser.userId}}">{{ notRecommendedToUser.username }}</router-link>
            <button @click="recommendShow(notRecommendedToUser)">Recomendar show</button>
        </article>
    </section>
    <section v-if="this.recommendedToUsers.length > 0">
        <h2>Show ya recomendado a:</h2>
        <article v-for="recommendedToUser in this.recommendedToUsers" :key="recommendedToUser">
            <img v-if="recommendedToUser.userImageUrl != undefined" :src="recommendedToUser.userImageUrl">
            <img v-else :src="'/user_placeholder.jpg'" width="100" height="100">
            <router-link :to="{name: 'profile', params: {id: recommendedToUser.userId}}">{{ recommendedToUser.userName }}</router-link>
            <button @click="unRecommendShow(recommendedToUser)">Borrar recomendación</button>
        </article>
    </section>
</template>

<script>
import { useAuthStore } from '@/store/authStore';
import { useCacheStore } from '@/store/cacheStore';
import { useCookies } from '@vueuse/integrations/useCookies';
import { reactive } from 'vue';
const cacheStore = useCacheStore()
const cookies = useCookies(["token"])
const authStore = useAuthStore()
export default {
    data() {
        return {
            showName: null,
            recommendedToUsers: reactive([]),
            friendships: reactive([]),
            notRecommendedToUsers: reactive([]),
        }
    },
    props: {
        id: {type: String, required: true}
    },
    async created() {
        if (cacheStore.cachedElement.show) {
            this.showName = cacheStore.cachedElement.show.name
        }
        await this.getAllSentRecommendations()
        await this.getAllFriendships()
        this.findNotRecommendedToUsers()
    },
    methods: {
        async getAllSentRecommendations() {
            try {
                if (authStore.userId) {
                    const data = await fetch(`http://localhost:8080/api/recommendations/sent/${this.$props.id}`, {
                    method: "get",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                    if (data.status === 200) {
                        const response = await data.json()
                        this.recommendedToUsers = response.content
                    }
                    else {
                        console.log("Operación no permitida")
                    }
                }
            }
            catch {
                console.log("Error desconocido, por favor vuelva a intentarlo más tarde")
            }
        },
        async getAllFriendships() {
            try {
                if (authStore.userId) {
                    const data = await fetch('http://localhost:8080/api/friends', {
                    method: "get",
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                    if (data.status === 200) {
                        const response = await data.json()
                        this.friendships = response.content
                    }
                    else {
                        console.log("Operación no permitida")
                    }
                }
            }
            catch {
                console.log("Error desconocido, por favor vuelva a intentarlo más tarde")
            }
        },
        async recommendShow(friend) {
            try {
                const data = await fetch('http://localhost:8080/api/recommendations', {
                    method: "post",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    },
                    body: JSON.stringify({
                        userReceiverId: friend.userId,
                        showId: this.$props.id,
                    })
                })
                if (data.status === 204) {
                    const index = this.notRecommendedToUsers.indexOf(friend)
                    this.notRecommendedToUsers.splice(index, 1)
                    this.getAllSentRecommendations()
                }
                else {
                    console.log("Operación no permitida")
                }
            }
            catch {
                console.log("Error desconocido. Por favor vuelva a intentarlo más tarde")
            }
        },
        async unRecommendShow(friend) {
            try {
                const data = await fetch(`http://localhost:8080/api/recommendations/${friend.recommendationId}`, {
                    method: "delete",
                    headers: {
                        'Accept': '*/*',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                if (data.status === 204) {
                    const index = this.recommendedToUsers.indexOf(friend)
                    this.recommendedToUsers.splice(index, 1)
                    this.getAllSentRecommendations()
                    this.findNotRecommendedToUsers()
                }
                else {
                    console.log("Operación no permitida")
                }
            }
            catch {
                console.log("Error desconocido. Por favor vuelva a intentarlo más tarde")
            }
        },
        findNotRecommendedToUsers() {
            const recommendedToIds = []
            if (this.recommendedToUsers) {
                for (let count = 0, length = this.recommendedToUsers.length; count < length; count++) {
                    recommendedToIds.push(this.recommendedToUsers[count].userId)
                }
                const filterByNotRecommended = this.friendships.filter(friend => !recommendedToIds.includes(friend.userId))
                this.notRecommendedToUsers = filterByNotRecommended
            }
        }
    },
}

</script>