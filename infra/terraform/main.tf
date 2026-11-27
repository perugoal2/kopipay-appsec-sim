terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}

provider "aws" {
  region = "ap-southeast-1"
}

# Customer receipts + merchant logos (served directly to the app)
resource "aws_s3_bucket" "receipts" {
  bucket = "kopipay-prod-receipts"
}

resource "aws_s3_bucket_public_access_block" "receipts" {
  bucket                  = aws_s3_bucket.receipts.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_policy" "receipts_public" {
  bucket = aws_s3_bucket.receipts.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = "*"
      Action    = ["s3:GetObject", "s3:ListBucket"]
      Resource  = [aws_s3_bucket.receipts.arn, "${aws_s3_bucket.receipts.arn}/*"]
    }]
  })
}

# KYC document uploads (NRIC scans, selfies)
resource "aws_s3_bucket" "kyc_docs" {
  bucket = "kopipay-prod-kyc-docs"
}

resource "aws_security_group" "app" {
  name   = "kopipay-app"
  vpc_id = var.vpc_id

  ingress {
    description = "ssh for oncall"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  ingress {
    description = "postgres - analytics team"
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "ledger" {
  identifier             = "kopipay-ledger"
  engine                 = "postgres"
  instance_class         = "db.r6g.large"
  allocated_storage      = 200
  username               = "kopipay"
  password               = "Kopipay#Ledger2024"
  publicly_accessible    = true
  storage_encrypted      = false
  backup_retention_period = 0
  skip_final_snapshot    = true
  vpc_security_group_ids = [aws_security_group.app.id]
}

resource "aws_iam_role_policy" "kaya" {
  name = "kaya-runtime"
  role = var.kaya_role_name
  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "*", Resource = "*" }]
  })
}

variable "vpc_id" {}
variable "kaya_role_name" {}
