<template>
    <router-link to="/">Home</router-link>
    <div>
        <input type="text" id="showQuery" name="showQuery" v-model="showQuery" placeholder="¿Qué quieres buscar?" class="form__input">
        <router-link class="form__button" :to="{name: 'results', params: {query: showQuery}}">Buscar</router-link>
    </div>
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
                user: null,
                showQuery: "",
            }
        },
        created() {
            cookies.addChangeListener(() => {
                this.token = cookies.get("token")
                this.getUserDataFromToken()
            })
            this.token = cookies.get("token")
            this.getUserDataFromToken()
        },
        methods: {
            async getUserDataFromToken() {
                if (!(this.token == undefined)) {
                    const data = await fetch(`http://localhost:8080/api/users`, {
                    method: 'get',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + cookies.get("token")
                    }})
                    try {
                        const response = await data.json()
                        if (data.status === 200) {
                            this.user = response
                        }
                    }
                    catch {
                        cookies.remove("token")
                    }
                    // if (data.status === 200) {
                    //     this.user = response
                    // }
                    // else {
                        
                    // }
                }
                this.switchProfileAndLogInButtons()
            },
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