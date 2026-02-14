import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import ValentineEnvelope3D from './ValentineEnvelope.jsx'

function App() {

  return <ValentineEnvelope3D onOpen={() => console.log("opened!")} />;
}

export default App
