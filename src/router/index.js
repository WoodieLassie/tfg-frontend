import Home from "@/views/Home.vue"
import { createRouter, createWebHistory } from "vue-router"

const routes = [
    {
        path: "/", name: "Home", component: Home
    },
    {
        //Autenticación con las cookies. Si ya esta logeado, redireccionar al perfil
        path: "/login", 
        name: "login",
        component: () => import("../views/Login.vue")
    },
    {
        //Autenticación con las cookies. Si ya esta logeado, redireccionar al perfil
        path: "/register", 
        name: "register",
        component: () => import("../views/Register.vue")
    },
    {
        path: "/search/:query?",
        name: "search",
        props: route => ({...route.params, query: route.params.query}),
        component: () => import("../views/Search.vue")
    },
    {
        path: "/shows/:id",
        name: "shows",
        props: route => ({...route.params, id: route.params.id}),
        component: () => import("../views/Show.vue")
    },
    {
        path: "/season/:id",
        name: "seasons",
        props: route => ({...route.params, id: route.params.id}),
        component: () => import("../views/Season.vue")
    },
    {
        path: "/episode/:id",
        name: "episodes",
        props: route => ({...route.params, id: route.params.id}),
        component: () => import("../views/Episode.vue")
    },
    {
        path: "/character/:id",
        name: "characters",
        props: route => ({...route.params, id: route.params.id}),
        component: () => import("../views/Character.vue")
    },
    {
        path: "/actor/:id",
        name: "actors",
        props: route => ({...route.params, id: route.params.id}),
        component: () => import("../views/Actor.vue")
    },
    {
        //Autenticación con las cookies. Si no esta logeado, redireccionar al login
        path: "/profile/:id",
        name: "profile",
        props: route => ({...route.params, id: route.params.id}),
        component: () => import("../views/Profile.vue")
    },
    {
        path: "/chats",
        name: "chats",
        component: () => import("../views/Chat.vue")
    },
    {
        path: "/recommend/:id",
        name: "recommend",
        props: route => ({...route.params, id: route.params.id}),
        component: () => import("../views/Recommend.vue")
    },
    {
        path: "/admin",
        name: "adminPanel",
        component: () => import("../views/AdminPanel.vue")
    },
    {
        path: "/admin/:objectType/:id?",
        name: "adminEditor",
        props: route => ({...route.params, objectType: route.params.objectType, id: route.params.id}),
        component: () => import("../views/AdminEditor.vue")
    }
    // /show/?showId/seasons --> Endpoint de seasons findAll
    // /show/?ShowId/seasons/?seasonId --> Endpoint de season findById
    // /show/?ShowId/seasons/?seasonId/episodes --> Endpoint de episodes que busca por temporada
    // /show/?Showid/seasons/?seasonId/episodes/?episodeId --> Dará también toda la información sobre personajes y actores. Endpoint de findById de episode
    // /characters
    // /characters/?characterId
    // /actors
    // /actors/?actorId
    // /profile/?userId
    // /admin
]
const router = createRouter({
    history: createWebHistory(),
    routes
})
export default router