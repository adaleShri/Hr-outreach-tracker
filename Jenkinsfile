pipeline {

    agent any

    tools {
        nodejs "node18"
    }

    environment {

        IMAGE_NAME = "YOUR_DOCKERHUB_USERNAME/hr-outreach-tracker"

    }

    stages {

        stage('Checkout') {

            steps {

                git branch: 'main',
                url: 'https://github.com/adaleShri/Hr-outreach-tracker.git'

            }
        }

        stage('Install Dependency') {

            steps {

                sh 'npm install'

            }
        }

        stage('SonarQube Scan') {

            steps {

                withSonarQubeEnv('SonarQube') {

                    sh '''
                    sonar-scanner \
                    -Dsonar.projectKey=hr-outreach \
                    -Dsonar.sources=. \
                    -Dsonar.host.url=http://YOUR_SERVER_IP:9000 \
                    -Dsonar.login=$SONAR_AUTH_TOKEN
                    '''

                }
            }
        }

        stage('Quality Gate') {

            steps {

                timeout(time: 5, unit: 'MINUTES') {

                    waitForQualityGate abortPipeline: true

                }

            }

        }

        stage('Trivy File Scan') {

            steps {

                sh 'trivy fs .'

            }

        }

        stage('Build Docker Image') {

            steps {

                sh "docker build -t $IMAGE_NAME:${BUILD_NUMBER} ."

            }

        }

        stage('Trivy Image Scan') {

            steps {

                sh "trivy image $IMAGE_NAME:${BUILD_NUMBER}"

            }

        }

        stage('Push Docker Image') {

            steps {

                withCredentials([usernamePassword(
                credentialsId: 'dockerhub',
                usernameVariable: 'USER',
                passwordVariable: 'PASS'
                )]) {

                sh '''
                echo $PASS | docker login -u $USER --password-stdin
                docker push $IMAGE_NAME:${BUILD_NUMBER}
                docker tag $IMAGE_NAME:${BUILD_NUMBER} $IMAGE_NAME:latest
                docker push $IMAGE_NAME:latest
                '''

                }

            }

        }

        stage('Deploy Docker') {

            steps {

                sh '''
                docker stop hr-outreach || true
                docker rm hr-outreach || true

                docker run -d \
                --name hr-outreach \
                -p 5000:5000 \
                $IMAGE_NAME:latest
                '''
            }
        }

    }

    post {

        always {

            sh 'docker image prune -f'

        }

        success {

            echo 'Deployment Successful'

        }

        failure {

            echo 'Pipeline Failed'

        }

    }

}
