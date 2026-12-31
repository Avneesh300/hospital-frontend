import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'


export default function Layout() {

  return (
    <>
      <div className="container-fluied position-relative">
        <div className="alert-container"></div>
        <Navbar />
        <main className="mt-5">
          <Outlet />
        </main>
      </div>

    </>
  )
}
