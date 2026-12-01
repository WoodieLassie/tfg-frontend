<template>
    <router-link to="/">Home</router-link>
        <router-link to="/search">Search</router-link>
    <router-link v-if="showProfile === false" to="/login">Log in</router-link>
    <router-link v-if="showProfile === true" :key="token" :to="{name: 'profile', params: {id: user.id}}">Perfil</router-link>
</template>

<script>
    import {useCookies} from '@vueuse/integrations/useCookies'
    import {ref} from 'vue'
    const cookies = useCookies(["token"])
    export default {
        data() {
            return {
                token: cookies.get("token"),
                showProfile: ref(null),
                user: null
            }
        },
        async created() {
            cookies.addChangeListener(() => {
                this.token = cookies.get("token")
                this.switchProfileAndLogInButtons()
            })
            const data = await fetch(`http://localhost:8080/api/users`, {
            method: 'get',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + cookies.get("token")
            }})
            const response = await data.json()
            this.user = response
            this.switchProfileAndLogInButtons()
        },
        methods: {
            switchProfileAndLogInButtons() {
                if (this.token === null || this.token === undefined) {
                    this.showProfile = false
                }
                else {
                    this.showProfile = true
                }
            }
        }
    }
</script>