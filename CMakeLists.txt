cmake_minimum_required(VERSION 3.16)
project(Khagola LANGUAGES C)
set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)
find_program(NODE_EXECUTABLE node)
if(NOT NODE_EXECUTABLE)
  message(FATAL_ERROR "Install Node.js 20+ to generate C and WebAssembly")
endif()
file(GLOB KH_INPUTS CONFIGURE_DEPENDS src/*.kha compiler/*.cjs)
add_custom_command(
  OUTPUT ${CMAKE_CURRENT_SOURCE_DIR}/generated/application.inc
         ${CMAKE_CURRENT_SOURCE_DIR}/generated/kernel.inc
         ${CMAKE_CURRENT_SOURCE_DIR}/generated/varga.h
  COMMAND ${NODE_EXECUTABLE} compiler/verify-grid.cjs
  COMMAND ${NODE_EXECUTABLE} compiler/wasm.cjs
  WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
  DEPENDS ${KH_INPUTS}
  VERBATIM)
add_custom_target(emit DEPENDS ${CMAKE_CURRENT_SOURCE_DIR}/generated/application.inc
                               ${CMAKE_CURRENT_SOURCE_DIR}/generated/kernel.inc
                               ${CMAKE_CURRENT_SOURCE_DIR}/generated/varga.h)
add_library(khagola STATIC runtime/kernel.c runtime/application.c runtime/v16.c runtime/client.c)
add_dependencies(khagola emit)
target_include_directories(khagola PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/runtime)
if(MSVC)
  target_compile_options(khagola PRIVATE /fp:strict /utf-8)
else()
  target_compile_options(khagola PRIVATE -fno-fast-math -ffp-contract=off)
  target_link_libraries(khagola PUBLIC m)
endif()
if(NOT ANDROID AND NOT IOS)
  add_executable(kala runtime/cli.c)
  target_link_libraries(kala PRIVATE khagola)
endif()
