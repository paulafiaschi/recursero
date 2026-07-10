"use client";

import { useState, useEffect, useRef } from "react";
import Ficha from "./Ficha";
import FilterButton from "./FilterButton";
import SubfilterButton from "./SubfilterButton";

export default function Main(props) {
  useEffect(() => {
    console.log("Data received in client:", props.data);
  }, [props.data]);

  const [filter, setFilter] = useState("Todas");
  const [filteredList, setFilteredList] = useState(props.data);
  const [subcategories, setSubcategories] = useState([new Set()]);
  const [subcategory, setSubcategory] = useState("");
  const [subfilteredList, setSubfilteredList] = useState([]);

  const [isSearching, setIsSearching] = useState(0);
  const [searchedResults, setSearchedResults] = useState([]);
  const searchGroup = useRef();
  let cleanData = props.data;

  useEffect(() => {
    setSubcategories([]);
    const newSubcategories = new Set(
      filteredList.map((item) => item.Subcategoría),
    );
    setSubcategories(Array.from(newSubcategories));
  }, [filter, props.data, filteredList]);

  function filterList(f) {
    setFilter(f);
    setFilteredList(
      props.data.filter((ficha) =>
        Array.isArray(ficha.Categoría)
          ? ficha.Categoría.includes(f)
          : ficha.Categoría === f,
      ),
    );
    setSubfilteredList([]);
    setSubcategory("");
  }

  function subfilterList(s) {
    s === "Limpiar" ? setSubcategory("") : setSubcategory(s);

    setSubfilteredList(
      filteredList.filter((ficha) => ficha.Subcategoría === s),
    );
  }

  const categories = ["Todas"];

  props.data.map((ficha) => {
    const categorias = Array.isArray(ficha.Categoría)
      ? ficha.Categoría
      : [ficha.Categoría];

    categorias.forEach((cat) => {
      if (!categories.includes(cat)) {
        categories.push(cat);
      }
    });
  });

  var accent_map = {
    á: "a",
    é: "e",
    í: "i",
    ó: "o",
    ú: "u",
    Á: "a",
    É: "e",
    Í: "i",
    Ó: "o",
    Ú: "u",
  };

  // Fixed: now handles arrays (multi-category items) as well as strings/null/undefined
  function accent_fold(s) {
    if (!s) return "";
    if (Array.isArray(s)) s = s.join(" ");
    s = String(s);
    var ret = "";
    for (var i = 0; i < s.length; i++) {
      ret += accent_map[s.charAt(i)] || s.charAt(i);
    }
    return ret;
  }

  // Fixed: explicit, readable logic instead of the `[] && x` truthiness trick
  function searchInfo(e) {
    const input = e.target.value.toLowerCase();

    if (input === "") {
      setSearchedResults([]);
      setIsSearching(0);
      return;
    }

    const results = props.data.filter((item) => {
      return (
        accent_fold(item.Nombre).toLowerCase().includes(input) ||
        accent_fold(item.Categoría).toLowerCase().includes(input)
      );
    });

    setSearchedResults(results);
    setIsSearching(results.length === 0 ? 2 : 1);
  }

  cleanData =
    isSearching === 1
      ? searchedResults
      : subfilteredList.length !== 0
        ? subfilteredList
        : filter === "Todas"
          ? props.data
          : filteredList;

  return (
    <>
      <div className="search md:absolute md:right-36">
        <label className="input input-bordered flex items-center gap-2 md:w-96 w-80 mx-auto mb-8">
          <input
            type="text"
            className="grow"
            placeholder="Buscar..."
            id="searchBar"
            ref={searchGroup}
            onChange={searchInfo}
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="w-4 h-4 opacity-70"
          >
            <path
              fillRule="evenodd"
              d="M9.965 11.026a5 5 0 1 1 1.06-1.06l2.755 2.754a.75.75 0 1 1-1.06 1.06l-2.755-2.754ZM10.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z"
              clipRule="evenodd"
            />
          </svg>
        </label>
      </div>
      <h2 className="text-3xl pl-3 font-bold mb-6 bg-amber-200 py-4">
        Recursero
      </h2>
      {isSearching === 0 ? (
        <h2 className="text-xl pl-3 my-8 mb-2"> Categorías</h2>
      ) : isSearching === 1 ? (
        <>
          <h2 className="text-xl pl-3 my-16">
            Se encontraron {searchedResults.length} recursos
          </h2>
          <div className="text-sm breadcrumbs pl-3 bg-amber-100">
            <ul>
              <li>&nbsp;</li>
            </ul>
          </div>
        </>
      ) : isSearching === 2 ? (
        <>
          <h2 className="text-xl pl-3 font-bold my-16 mb-4">
            Ningún resultado :&#40;
          </h2>
          <h3 className="text-lg pl-3 mb-8">
            Prueba buscando un término diferente o explora &darr;
          </h3>
          <div className="text-sm breadcrumbs pl-3 bg-amber-100">
            <ul>
              <li>&nbsp;</li>
            </ul>
          </div>
        </>
      ) : null}

      {isSearching === 0 && (
        <>
          <div className="filters menu lg:menu-horizontal gap-3 mb-2 w-full">
            {categories.map((c, i) => {
              return (
                <FilterButton
                  filterWord={c}
                  setFilter={setFilter}
                  filter={filter}
                  filterList={filterList}
                  key={i}
                />
              );
            })}
          </div>
          <div className="filters menu lg:menu-horizontal gap-3 mb-8">
            {filter != "Todas"
              ? subcategories.map((s, i) => {
                  return (
                    <SubfilterButton
                      filterWord={s}
                      subfilterList={subfilterList}
                      filter={filter}
                      filterList={filterList}
                      key={i}
                      subcategory={subcategory}
                    />
                  );
                })
              : null}
            {filter != "Todas" && subcategory != "" ? (
              <SubfilterButton
                filterWord={"Limpiar"}
                subfilterList={subfilterList}
                filter={filter}
                filterList={filterList}
                key={999}
                subcategory={subcategory}
              />
            ) : null}
          </div>

          <div className="text-sm breadcrumbs pl-3 bg-amber-100">
            <ul>
              {filter === "Todas" ? <li>&nbsp;</li> : <li>{filter}</li>}
              {subcategory != "" ? <li>{subcategory}</li> : null}
            </ul>
          </div>
        </>
      )}
      <div className="overflow-x-auto">
        <table className="table p-12 m-auto">
          <tbody>
            {cleanData.map((ficha) => {
              return <Ficha props={ficha} key={ficha._id} />;
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
