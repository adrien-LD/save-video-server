#!/bin/bash
sudo chown  $(whoami):$(whoami) /root/.docker/config.json -R
sudo chmod g+rwx /root/.docker/config.json -R
docker -v
docker compose up --build -d
