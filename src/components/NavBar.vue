<template>
    <router-link to="/">Home</router-link>
    <div>
        <input type="text" id="showQuery" name="showQuery" v-model="showQuery" placeholder="¿Qué quieres buscar?" class="form__input">
        <router-link class="form__button" :to="{name: 'results', params: {query: showQuery}}">Buscar</router-link>
    </div>
    <router-link to="/search">Search</router-link>
    <router-link v-if="checkIfLoggedIn === null" to="/login">Log in</router-link>
    <router-link v-else :to="{name: 'profile', params: {id: this.authStore.userId}}">Perfil</router-link>
</template>

<script>
    import {useAuthStore } from '../store/authStore.js';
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
        }
    }
</script>