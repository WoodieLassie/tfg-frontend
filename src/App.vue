<template>
  <div>
    <NavBar @do-logout="logout"></NavBar>
    <router-view></router-view>
  </div>
</template>

<script>
//TODO: Race condition en Profile entre useAuthStore y created() que provoca que si se actualiza manualmente el perfil a veces no carga correctamente el boton de amistad
import NavBar from './components/NavBar.vue';
import {useCookies} from '@vueuse/integrations/useCookies';
import {useAuthStore} from './store/authStore.js';
const cookies = useCookies(["token"])
export default {
  components : {
    NavBar
  },
  data() {
    return {
      authStore: useAuthStore()
    }
  },
  created() {
      cookies.addChangeListener(() => {
          this.getUserDataFromToken()
      })
      this.getUserDataFromToken()
  },
  methods: {
    async getUserDataFromToken() {
      try {
        if (!(cookies.get("token") == undefined)) {
          const data = await fetch(`http://localhost:8080/api/users`, {
          method: 'get',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + cookies.get("token")
          }})
              const response = await data.json()
              if (data.status === 200) {
                this.authStore.userId = response.id
                this.authStore.userRole = response.role
              }
              else {
                cookies.remove("token", { path: "/" });
                this.authStore.userId = null
                this.authStore.userRole = null
              }  
        }
        else {
          this.authStore.userId = null
          this.authStore.userRole = null
        }}
      catch {
        cookies.remove("token", { path: "/" });
        this.authStore.userId = null
        this.authStore.userRole = null
      }
    },
    logout() {
      cookies.remove("token", { path: "/" });
      this.authStore.userId = null
      this.authStore.userRole = null
      this.$router.push("/")
    }
  }
}

</script>
