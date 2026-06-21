import Header from './components/Header.jsx'
import Body from './components/Body.jsx'
import Tree from './components/Tree.jsx'
import Klik from './components/Klik.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <div className="page">
      <Header />
      <main className="main">
        <Body />
        <aside className="col-r">
          <Tree />
        </aside>
      </main>
      <Footer />
      <Klik />
    </div>
  )
}
