<template>
    <router-link to="/">Home</router-link>
    <div>
        <input type="text" id="showQuery" name="showQuery" v-model="showQuery" placeholder="¿Qué quieres buscar?" class="form__input">
        <router-link @click="clearSearchBox" v-model="showQuery" class="form__button" :to="{name: 'search', params: {query: showQuery}}">Buscar</router-link>
    </div>
    <router-link v-if="checkIfLoggedIn === null" :to="{name: 'login'}">Log in</router-link>
    <router-link v-if="checkIfLoggedIn != null" :to="{name: 'profile', params: {id: this.authStore.userId}}">Perfil</router-link>
    <router-link v-if="checkIfLoggedIn != null" :to="{name: 'chats'}">Chats</router-link>
    <router-link v-if="this.authStore.userRole === 'ADMIN'" :to="{name: 'adminPanel'}">Admin panel</router-link>
    <button v-if="checkIfLoggedIn != null" @click="$emit('do-logout')">Log out</button>
</template>

<script>
    import {useAuthStore} from '../store/authStore.js';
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
        emits: ["do-logout"],
        methods: {
            clearSearchBox() {
                this.showQuery = ""
            }
        },
    }
</script>