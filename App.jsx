import React from "react";
import "./App.css";

function App() {

  return (

    <div className="container">

      {/* Website Header */}

      <header>

        <h1>Student Help Desk</h1>

        <p>Your Problems, Our Responsibility</p>

      </header>


      {/* Welcome Section */}

      <section className="welcome">

        <h2>Welcome to Student Help Desk</h2>

        <p>
          Facing any college-related problem?
          We are here to help you.
        </p>

        <button>
          Submit Your Complaint
        </button>

      </section>


      {/* Complaint Categories */}

      <section className="categories">

        <h2>How Can We Help You?</h2>

        <div className="category-list">

          <div className="card">

            <h3>Academic Issues</h3>

            <p>
              Problems related to classes and teachers.
            </p>

          </div>


          <div className="card">

            <h3>Examination Issues</h3>

            <p>
              Problems related to exams and results.
            </p>

          </div>


          <div className="card">

            <h3>Fees Issues</h3>

            <p>
              Problems related to college fees.
            </p>

          </div>


          <div className="card">

            <h3>Hostel Issues</h3>

            <p>
              Problems related to hostel facilities.
            </p>

          </div>

        </div>

      </section>


      {/* Website Footer */}

      <footer>

        <p>Student Help Desk © 2026</p>

      </footer>

    </div>

  );

}

export default App;
