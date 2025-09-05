#!/bin/bash

# Проверяем, переданы ли аргументы
if [ "$#" -ne 2 ]; then
    echo "Использование: $0 <начальная_дата> <конечная_дата>"
    exit 1
fi

start_date="$1"
end_date="$2"

sudo -u postgres psql -v start_date="'$start_date'" -v end_date="'$end_date'" -f ./sql/mounth_sales.sql