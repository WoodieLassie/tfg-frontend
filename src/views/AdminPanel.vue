<template>
    <div>
        <router-link :to="{name: 'adminEditor', params: {objectType: 'show'}}">Crear show</router-link>
        <router-link :to="{name: 'adminEditor', params: {objectType: 'character'}}">Crear personaje</router-link>
        <router-link :to="{name: 'adminEditor', params: {objectType: 'actor'}}">Crear actor</router-link>
        <router-link :to="{name: 'adminEditor', params: {objectType: 'user'}}">Gestionar usuarios</router-link>
    </div>
</template>

<script>

export default {

}

</script>