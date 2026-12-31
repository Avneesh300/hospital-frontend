import React from "react";
export default function Footer(){
    return (
          <footer class="bg-dark  text-white py-3">
    <div class="container-fluid text-center">
        <div class="row align-items-center text-center text-md-start">
            
            <div class="col-md-12 mb-2 text-center">
                <p class="mb-0">
                    <i class="fa-regular fa-copyright"></i> 2026 ABC Hospital.
                </p>
            </div>

            <div class="col-md-12 text-center">
                <a href="https://facebook.com" target="_blank" class="text-white text-decoration-none me-3 fs-5">
                    <i class="fa-brands fa-facebook"></i>
                </a>
                <a href="https://twitter.com" target="_blank" class="text-white text-decoration-none fs-5">
                    <i class="fa-brands fa-twitter"></i>
                </a>
            </div>

        </div>
    </div>
</footer>
    )
}