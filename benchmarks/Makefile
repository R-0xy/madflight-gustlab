CXX := clang++
CC  := clang
CXXFLAGS := -O2 -std=c++17 -Wall -Wextra -I../src
CFLAGS   := -O2 -Wall -I../src

TARGET := results/run_benchmarks

all: $(TARGET) run plots

results:
	mkdir -p results

$(TARGET): run_benchmarks.cpp ../src/pid/LadrcCore.h ../src/ahr/Mahony/Mahony.cpp ../src/ahr/Madgwick/Madgwick.cpp ../src/ahr/vqf/vqf.c ../src/tbx/quaternion.cpp ../src/tbx/maths.cpp | results
	$(CC) $(CFLAGS) -c ../src/ahr/vqf/vqf.c -o results/vqf.o
	$(CXX) $(CXXFLAGS) run_benchmarks.cpp \
		../src/ahr/Mahony/Mahony.cpp \
		../src/ahr/Madgwick/Madgwick.cpp \
		../src/tbx/quaternion.cpp \
		../src/tbx/maths.cpp \
		results/vqf.o -lm -o $(TARGET)

run: $(TARGET)
	cd .. && ./benchmarks/$(TARGET)

plots: run
	python3 plot_results.py

clean:
	rm -rf results/run_benchmarks results/vqf.o
