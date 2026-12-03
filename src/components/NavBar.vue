<template>
    <router-link to="/">Home</router-link>
    <div>
        <input type="text" id="showQuery" name="showQuery" v-model="showQuery" placeholder="¿Qué quieres buscar?" class="form__input">
        <router-link class="form__button" :to="{name: 'Search', params: {query: showQuery}}">Buscar</router-link>
    </div>
    <router-link v-if="checkIfLoggedIn === null" to="/login">Log in</router-link>
    <router-link v-if="checkIfLoggedIn != null" :to="{name: 'profile', params: {id: this.authStore.userId}}">Perfil</router-link>
    <button v-if="checkIfLoggedIn != null" @click="$emit('do-logout')">Log out</button>
</template>

<script>
    import {useAuthStore} from '../store/authStore.js';
    import {useCookies} from '@vueuse/integrations/useCookies';
    const cookies = useCookies(["token"])
    export default {
        data() {
            return {
                showQuery: "",
                authStore: useAuthStore()
            }
        },
        computed: {
            checkIfLoggedIn() {
                return this.authStore.userId
            }
        },
        methods: {
            logout() {
                cookies.remove("token")
            }
        },
        emits: ["do-logout"]
    }
</script>